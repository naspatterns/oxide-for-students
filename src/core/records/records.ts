/**
 * 본문의 표시를 한 건씩, 놓인 자리(구획, 문단, 화자)와 함께 읽는다.
 * 집계, 내보내기, 요청문의 예시, 이름 모아 보기가 모두 이 목록 하나에서 나온다.
 */
import { sectionsOf, type Section } from '../sections/sections.ts';
import { proposersOf } from '../proposals/provenance.ts';
import { certLabel, marksOf, type Mark } from '../schema-table/marks.ts';
import {
  choiceLabel,
  isBarePointer,
  rowFor,
  typesOf,
  usableRows,
  type SchemaTable,
} from '../schema-table/table.ts';
import { nameOf } from '../structure/outline.ts';
import { peopleOf } from '../structure/people.ts';
import { elementLabel } from '../tei/elements.ts';
import { memoOf } from '../tei/tagging.ts';
import { fullText, isFootnote, plainText, unitsOf, type Unit } from '../tei/units.ts';
import { descendants, getAttr, isElement, type XmlDocument, type XmlElement } from '../xml/tree.ts';

export interface MarkRecord {
  readonly mark: Mark;
  /** 놓인 자리로 지은 번호. 다른 표시를 더하거나 빼도 바뀌지 않는다. */
  readonly number: string;
  /** 구획의 이름. 구획 밖이면 빈 글. */
  readonly section: string;
  /** 놓인 줄. 단위 전체의 표시이면 그 단위의 첫 문단. */
  readonly line: number;
  readonly lineId: string;
  /** 줄 안의 자리(UTF-16). 단위 전체의 표시이면 없다. */
  readonly start?: number;
  readonly end?: number;
  readonly paragraph: string;
  readonly speaker: string;
  readonly category: string;
  readonly subtype: string;
  readonly quote: string;
  /** ref의 식별자들. */
  readonly targets: readonly string[];
  readonly cert: string;
  readonly ai: boolean;
  readonly memo: string;
}

/** 표에 있으면 표의 이름, 없으면 적힌 값이나 요소의 이름. */
export function categoryOf(table: SchemaTable, mark: Mark): string {
  const row = rowFor(table, mark);
  if (row) return choiceLabel({ row, type: isBarePointer(row) ? undefined : mark.type });
  if (mark.type) return mark.type;
  return mark.kind === 'pointer' ? '가리킴' : (elementLabel(mark.element) ?? mark.element);
}

/** 줄마다의 번호표. 없으면 놓인 차례로 부른다. */
export const lineId = (el: XmlElement, index: number): string =>
  getAttr(el, 'xml:id') ?? `줄${index + 1}`;

const points = (s: string) => Array.from(s).length;

export function recordsOf(doc: XmlDocument, table: SchemaTable): MarkRecord[] {
  const marks = new Map<number, Mark[]>();
  for (const m of marksOf(doc)) marks.set(m.key, [...(marks.get(m.key) ?? []), m]);
  if (marks.size === 0) return [];
  const lines = unitsOf(doc);
  const index = new Map(lines.map((u, i) => [u.el.key, i]));
  const people = peopleOf(doc);
  const ai = proposersOf(doc).ai;
  const sectionOf = new Map<number, string>();
  for (const s of sectionsOf(doc)) for (const u of s.lines) sectionOf.set(u.el.key, s.name);
  const out: MarkRecord[] = [];
  const used = new Map<string, number>();
  const push = (
    el: XmlElement,
    line: Unit,
    speaker: string,
    place: { number: string; start?: number; end?: number; quote: string },
  ) => {
    for (const mark of marks.get(el.key) ?? []) {
      const times = (used.get(place.number) ?? 0) + 1;
      used.set(place.number, times);
      const memo = memoOf(doc, el.key);
      out.push({
        mark,
        ...place,
        number: times === 1 ? place.number : `${place.number}/${times}`,
        section: sectionOf.get(line.el.key) ?? '',
        line: line.el.key,
        lineId: lineId(line.el, index.get(line.el.key) ?? 0),
        paragraph: line.n ?? '',
        speaker,
        category: categoryOf(table, mark),
        subtype: mark.subtype ?? '',
        targets: (getAttr(el, 'ref') ?? '')
          .split(/\s+/)
          .flatMap((t) => (t.startsWith('#') ? t.slice(1) : [])),
        cert: certLabel(mark.cert) ?? '',
        ai: (getAttr(el, 'resp') ?? '').split(/\s+/).some((t) => ai.has(t.replace(/^#/, ''))),
        memo: memo ? fullText(memo) : '',
      });
    }
  };
  /** 줄 안의 태그들. 각주는 스스로 한 줄이다. */
  const inline = (line: Unit, id: string, speaker: string, el: XmlElement, base: number) => {
    let at = base;
    for (const child of el.children) {
      if (isElement(child) && child.name !== 'note') {
        const quote = plainText(child);
        const start = points(line.text.slice(0, at)) + 1;
        push(child, line, speaker, {
          number: `${id}.${start}-${start + points(quote) - 1}`,
          start: at,
          end: at + quote.length,
          quote,
        });
        inline(line, id, speaker, child, at);
      }
      at += plainText(child).length;
    }
  };
  const visit = (el: XmlElement, who: string) => {
    const speaker = el.name === 'sp' ? nameOf(el, people).detail : who;
    const at = index.get(el.key);
    const line = at === undefined ? undefined : lines[at];
    if (marks.has(el.key) && (line ?? el.name !== 'note')) {
      const inside = new Set([...descendants(el)].map((x) => x.key));
      const body = lines.filter((u) => inside.has(u.el.key));
      const first = line ?? body.find((u) => u.el.name !== 'speaker') ?? body[0];
      if (first && !(line && marks.get(el.key)?.[0]?.scope === 'span'))
        push(el, first, speaker, {
          number: getAttr(el, 'xml:id') ?? `단위${index.get(first.el.key) ?? 0}`,
          quote: '',
        });
      else if (first) {
        // 문단 밖에 홀로 놓인 태그
        push(el, first, speaker, {
          number: `${lineId(el, at ?? 0)}.1-${points(first.text)}`,
          start: 0,
          end: first.text.length,
          quote: first.text,
        });
      }
    }
    if (line && at !== undefined) {
      inline(line, lineId(el, at), speaker, el, 0);
      for (const x of descendants(el)) if (x !== el && isFootnote(x)) visit(x, speaker);
      return;
    }
    for (const c of el.children) if (isElement(c)) visit(c, speaker);
  };
  const body = doc.root.children.find((c) => isElement(c, 'text'));
  if (isElement(body)) visit(body, '');
  return out;
}

/** 범주의 이름을 표의 차례대로, 표에 없는 것은 나온 차례대로 뒤에. */
export function categoriesIn(records: readonly MarkRecord[], table: SchemaTable): string[] {
  const names = usableRows(table).flatMap((row) =>
    typesOf(row).map((type) => choiceLabel({ row, type })),
  );
  return [...new Set([...names, ...records.map((r) => r.category)])];
}

export interface Tally {
  readonly categories: readonly string[];
  readonly rows: readonly {
    readonly section: string;
    readonly counts: readonly number[];
    readonly total: number;
  }[];
  readonly totals: readonly number[];
  readonly total: number;
}
export const OUTSIDE = '구획 밖';

/** 구획×범주. 줄의 합과 칸의 합은 언제나 표시의 수와 같다. */
export function tally(
  all: readonly MarkRecord[],
  table: SchemaTable,
  sections: readonly Pick<Section, 'name'>[],
  skipLow = false,
): Tally {
  const records = skipLow ? all.filter((r) => r.mark.cert !== 'low') : all;
  const categories = categoriesIn(all, table);
  const names = sections.map((s) => s.name);
  if (sections.length === 0) names.push('');
  else if (records.some((r) => !names.includes(r.section))) names.push('');
  const count = (list: readonly MarkRecord[]) =>
    categories.map((c) => list.filter((r) => r.category === c).length);
  return {
    categories,
    rows: names.map((name) => {
      const mine = records.filter((r) => r.section === name);
      return {
        section: name || (sections.length === 0 ? '글 전체' : OUTSIDE),
        counts: count(mine),
        total: mine.length,
      };
    }),
    totals: count(records),
    total: records.length,
  };
}

/** 표 안에 붙일 한 칸. */
const cell = (value: string) => value.replace(/\s+/g, ' ').trim().replaceAll('|', '\\|');
export const tableLine = (cells: readonly string[]): string => `| ${cells.map(cell).join(' | ')} |`;

/** 진척표의 한 줄: 구획, 범위, 날짜, 걸린 시간, 범주별 건수, 망설인 곳과 처리. */
export function progressLine(
  section: { readonly name: string; readonly range: string },
  records: readonly MarkRecord[],
  table: SchemaTable,
  date: string,
): string {
  const mine = records.filter((r) => r.section === section.name || section.name === '글 전체');
  const counts = categoriesIn(mine, table).flatMap((c) => {
    const n = mine.filter((r) => r.category === c).length;
    return n > 0 ? `${c} ${n}` : [];
  });
  const low = mine.filter((r) => r.mark.cert === 'low');
  return tableLine([
    section.name,
    section.range,
    date,
    '',
    counts.join(', ') || '0',
    low.map((r) => `${r.quote || r.category}(확신 낮음)`).join(', '),
  ]);
}
