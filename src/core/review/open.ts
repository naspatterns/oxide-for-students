/** 의견 다는 검토(10주차): 구획 하나를 표시까지 담아 보내고, 짝은 고치지 않고 의견을 돌려준다. */
import { paragraphsNamed } from '../proposals/paragraphs.ts';
import { dayOf } from '../base/day.ts';
import { linesById, placeOf, type Kind, type Proposal, type Round } from '../proposals/proposal.ts';
import { fingerprint } from '../proposals/proposal.ts';
import { tagAt } from '../proposals/apply.ts';
import type { Section } from '../sections/sections.ts';
import { unitLabel, unitList } from '../schema-table/marks.ts';
import { choiceLabel, rowFor, type Choice, type SchemaTable } from '../schema-table/table.ts';
import { readHeader } from '../tei/header.ts';
import { unitsOf } from '../tei/units.ts';
import { serialize } from '../xml/serialize.ts';
import { findElement, type XmlDocument, type XmlElement } from '../xml/tree.ts';
import {
  applyMarks,
  fromAnnotations,
  sharedMarks,
  toAnnotations,
  type SharedMark,
} from './annotations.ts';
import {
  FORMAT,
  linesIn,
  linesOf,
  noType,
  openRequest,
  smallDocument,
  strip,
  VERSION,
  withIds,
  type Assessment,
  type Bundle,
  type BundleUnit,
} from './bundle.ts';

export interface OpenOptions {
  readonly section: Section;
  readonly schemaTable: string;
  readonly guide: { readonly name: string; readonly text: string } | undefined;
  readonly from: string;
  readonly id: string;
  readonly now: string;
}

export function makeOpenRequest(doc: XmlDocument, options: OpenOptions): Bundle | undefined {
  const full = withIds(doc);
  const inside = new Set(options.section.lines.map((u) => u.el.key));
  const all = new Set(unitsOf(full).map((u) => u.el.key));
  const units: BundleUnit[] = [];
  const parts: XmlElement[] = [];
  for (const u of unitList(full)) {
    const el = findElement(full.root, u.key);
    if (
      !el ||
      !u.id ||
      !unitsOf(full).some((x) => inside.has(x.el.key) && findElement(el, x.el.key))
    )
      continue;
    const clean = strip(el, all);
    parts.push(clean.name === 'note' ? { ...clean, name: 'p', attrs: noType(clean) } : clean);
    units.push({ id: u.id, label: unitLabel(full, el), role: 'target', lines: linesIn(full, el) });
  }
  if (units.length === 0) return undefined;
  const title = readHeader(doc).title;
  const marks = sharedMarks(
    full,
    units.map((u) => u.id),
  );
  return {
    format: FORMAT,
    version: VERSION,
    id: options.id,
    kind: 'request',
    mode: 'open',
    created: options.now,
    from: options.from,
    document: { title, section: options.section.name },
    units,
    tei: serialize(smallDocument(full, title, parts)).text,
    schemaTable: options.schemaTable,
    ...(options.guide ? { guide: options.guide } : {}),
    annotations: toAnnotations(marks, linesOf(units), options.from, options.now),
  };
}

/** 짝이 읽을 문서: 표시를 뺀 글에 표시를 다시 입힌다. */
export function openForOpinion(
  bundle: Bundle,
): { readonly doc: XmlDocument; readonly marks: number } | undefined {
  const blank = openRequest(bundle);
  if (!blank) return undefined;
  const { marks } = fromAnnotations(bundle.annotations ?? [], linesOf(bundle.units));
  return { doc: applyMarks(blank, marks).doc, marks: marks.length };
}

export interface Opinion {
  readonly kind: Kind;
  readonly source: string;
  /** 코드 포인트가 아니라 UTF-16. 파일로 나갈 때 바꾼다. */
  readonly start: number;
  readonly end: number;
  readonly quote: string;
  readonly element: string;
  readonly type?: string;
  readonly subtype?: string;
  /** 규칙서의 근거. */
  readonly basis: string;
  readonly about?: { readonly element: string; readonly start: number; readonly end: number };
}
export const OPINION_LIMIT = 5;

type Json = Record<string, unknown>;
const object = (v: unknown): Json => (typeof v === 'object' && v !== null ? (v as Json) : {});

/** 바뀐 자리 세기: UTF-16 ↔ 코드 포인트. */
const toPoint = (text: string, i: number) => Array.from(text.slice(0, i)).length;
const toUnit = (text: string, i: number) => Array.from(text).slice(0, i).join('').length;

export function makeOpenResponse(
  request: Bundle,
  opinions: readonly Opinion[],
  review: Assessment,
  from: string,
  now: string,
): Bundle {
  const { tei: _tei, schemaTable: _table, guide: _guide, annotations: _marks, ...rest } = request;
  const lines = linesOf(request.units);
  const shared = opinions.map((o): SharedMark => {
    const text = lines.get(o.source) ?? '';
    return {
      source: o.source,
      range: { start: toPoint(text, o.start), end: toPoint(text, o.end) },
      quote: o.quote,
      element: o.element,
      kind: 'values',
      ...(o.type ? { type: o.type } : {}),
      ...(o.subtype ? { subtype: o.subtype } : {}),
      ...(o.basis ? { memo: o.basis } : {}),
    };
  });
  return {
    ...rest,
    kind: 'response',
    from,
    created: now,
    review,
    annotations: toAnnotations(shared, lines, from, now).map((a, i) => {
      const o = opinions[i];
      const text = lines.get(o?.source ?? '') ?? '';
      return {
        ...a,
        motivation: 'commenting',
        opinion: {
          kind: o?.kind,
          ...(o?.about
            ? {
                about: {
                  element: o.about.element,
                  start: toPoint(text, o.about.start),
                  end: toPoint(text, o.about.end),
                },
              }
            : {}),
        },
      };
    }),
  };
}

const KINDS: readonly string[] = ['빠뜨림', '범주', '범위'];
const labelOf = (
  table: SchemaTable,
  m: Pick<SharedMark, 'element' | 'type' | 'subtype'>,
): string => {
  const row = rowFor(table, { ...m, kind: 'values' });
  const choice: Choice | undefined = row && {
    row,
    type: m.type,
    ...(m.subtype ? { subtype: m.subtype } : {}),
  };
  return choice ? choiceLabel(choice) : (m.type ?? m.element);
};

/** 짝의 결과 → 제안 묶음. 자리는 지금 열린 문서에서 다시 확인한다. 이 문서의 것이 아니면 undefined. */
export function roundFromResponse(
  response: Bundle,
  doc: XmlDocument,
  table: SchemaTable,
): Round | undefined {
  const full = withIds(doc);
  const now = linesById(full);
  const known = response.units.every((u) =>
    u.lines.every((l) => l.id === '' || now.get(l.id)?.text === l.text),
  );
  if (!known) return undefined;
  // 문서에 번호표가 없던 줄은 제안에서도 놓인 차례로 부른다.
  const ids = new Map([...linesById(doc)].map(([id, u]) => [u.el.key, id]));
  const lines = linesOf(response.units);
  const numbers = new Map(
    paragraphsNamed(doc, response.document.section ?? '').map((p) => [p.line.el.key, p.number]),
  );
  const proposals = (response.annotations ?? []).flatMap((a, i): Proposal[] => {
    const [m] = fromAnnotations([a], lines).marks;
    const opinion = object(object(a).opinion);
    const unit = m && now.get(m.source);
    if (!m?.range || !unit) return [];
    const kind = (KINDS.includes(String(opinion.kind)) ? opinion.kind : '빠뜨림') as Kind;
    const range = {
      start: toUnit(unit.text, m.range.start),
      end: toUnit(unit.text, m.range.end),
    };
    const old = object(opinion.about);
    const about = {
      start: toUnit(unit.text, Number(old.start)),
      end: toUnit(unit.text, Number(old.end)),
    };
    const el = opinion.about ? tagAt(unit, about, String(old.element)) : undefined;
    const p: Proposal = {
      id: String(i + 1),
      kind,
      paragraph: numbers.get(unit.el.key) ?? unit.n ?? '',
      source: ids.get(unit.el.key) ?? m.source,
      range,
      quote: m.quote,
      category: labelOf(table, m),
      cert: '',
      reason: m.memo ?? '',
      ...(opinion.about
        ? {
            about: {
              ...about,
              element: String(old.element),
              category: el
                ? labelOf(table, {
                    element: el.name,
                    ...Object.fromEntries(
                      el.attrs
                        .filter((x) => x.name === 'type' || x.name === 'subtype')
                        .map((x) => [x.name, x.value]),
                    ),
                  })
                : '',
            },
          }
        : {}),
    };
    return placeOf(doc, p) ? [p] : [{ ...p, aside: '본문에서 찾지 못함' }];
  });
  return {
    id: `${response.id}/${response.created}`,
    document: fingerprint(doc),
    section: response.document.section ?? '',
    by: 'peer',
    who: response.from || '짝',
    way: '의견 달기',
    date: dayOf(response.created),
    proposals,
    mine: [],
    ...(response.review ? { review: response.review } : {}),
  };
}
