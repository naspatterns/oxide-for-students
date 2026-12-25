/** 찾기: 본문에서 글자를 찾고, 이미 표시된 것과 아닌 것을 가린다. 본문을 바꾸는 길은 없다. */
import type { MarkRecord } from '../records/records.ts';
import { unitsOf } from '../tei/units.ts';
import type { XmlDocument } from '../xml/tree.ts';
import type { Section } from '../sections/sections.ts';

export interface Hit {
  readonly line: number;
  readonly start: number;
  readonly end: number;
  readonly paragraph: string;
  readonly section: string;
  readonly before: string;
  readonly words: string;
  readonly after: string;
  /** 이 자리를 품거나 겹친 표시. 좁은 것부터. */
  readonly records: readonly MarkRecord[];
}
export type Found =
  | { readonly ok: true; readonly hits: readonly Hit[] }
  | { readonly ok: false; readonly message: string };

const AROUND = 14;

export function find(
  doc: XmlDocument,
  query: string,
  records: readonly MarkRecord[],
  sections: readonly Section[] = [],
  regex = false,
): Found {
  const wanted = query.normalize('NFC');
  if (wanted.trim() === '') return { ok: true, hits: [] };
  let pattern: RegExp;
  try {
    pattern = new RegExp(
      regex ? wanted : wanted.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      'giu',
    );
  } catch {
    return { ok: false, message: '정규 표현식이 아직 끝나지 않았습니다. 괄호의 짝을 살펴보세요.' };
  }
  const sectionOf = new Map(
    sections.flatMap((s) => s.lines.map((u) => [u.el.key, s.name] as const)),
  );
  const hits = unitsOf(doc).flatMap((u) =>
    [...u.text.matchAll(pattern)].flatMap((m): Hit[] => {
      if (m[0] === '') return [];
      const start = m.index;
      const end = start + m[0].length;
      return [
        {
          line: u.el.key,
          start,
          end,
          paragraph: u.n ?? '',
          section: sectionOf.get(u.el.key) ?? '',
          before: u.text.slice(Math.max(0, start - AROUND), start),
          words: m[0],
          after: u.text.slice(end, end + AROUND),
          records: records
            .filter(
              (r) =>
                r.line === u.el.key &&
                r.start !== undefined &&
                r.end !== undefined &&
                r.start < end &&
                start < r.end,
            )
            .sort((a, b) => a.quote.length - b.quote.length),
        },
      ];
    }),
  );
  return { ok: true, hits };
}

/** 이 말을 셀 범주: 찾은 말과 글자가 같은 표시에 가장 많이 쓴 범주. */
export function likelyCategory(hits: readonly Hit[]): string | undefined {
  const counts = new Map<string, number>();
  for (const h of hits)
    for (const r of h.records)
      if (r.start === h.start && r.end === h.end)
        counts.set(r.category, (counts.get(r.category) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0];
}

export const isMarked = (hit: Hit, category: string): boolean =>
  hit.records.some((r) => category === '' || r.category === category);
