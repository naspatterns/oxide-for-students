/** 대응표: 색 → 요소와 속성. 주석마다 예외를 둘 수 있다. */
import type { Anchored } from '../annotations/anchor.ts';
import { toSpans, type Span } from '../annotations/conflicts.ts';
import { formatCsv } from '../annotations/csv.ts';
import type { Annotation } from '../annotations/types.ts';
import { cleanValue } from '../tei/elements.ts';
import { addTag, setMemo, type TagSpec } from '../tei/tagging.ts';
import { unitsOf } from '../tei/units.ts';
import type { XmlDocument } from '../xml/tree.ts';

export type Choice = TagSpec | 'skip';

export interface MappingRow {
  /** 아직 고르지 않았으면 undefined. */
  readonly choice: Choice | undefined;
  readonly meaning: string;
  readonly reason: string;
}
export interface Mapping {
  readonly rows: Readonly<Record<string, MappingRow>>;
  /** 주석의 id → 그 주석만의 대응. */
  readonly exceptions: Readonly<Record<string, Choice>>;
}

/** 색 없이 메모만 있는 주석(포스트잇)을 모으는 이름. */
export const NO_COLOR = '포스트잇';
export const colorOf = (a: Annotation): string => a.color || NO_COLOR;

export function startMapping(annotations: readonly Annotation[]): Mapping {
  const rows: Record<string, MappingRow> = {};
  for (const a of annotations) {
    const color = colorOf(a);
    // 활동지 5-1에서 포스트잇은 처음부터 note로 적혀 있다. 다른 색은 학생이 고른다.
    rows[color] ??= {
      choice: color === NO_COLOR ? { element: 'note' } : undefined,
      meaning: '',
      reason: '',
    };
  }
  return { rows, exceptions: {} };
}

/** seg는 type 값이 있어야 무엇인지 알 수 있다. */
export const isComplete = (choice: Choice | undefined): choice is Choice =>
  choice !== undefined &&
  (choice === 'skip' || choice.element !== 'seg' || cleanValue(choice.type ?? '') !== '');

export const choiceFor = (mapping: Mapping, a: Annotation): Choice | undefined =>
  mapping.exceptions[a.id] ?? mapping.rows[colorOf(a)]?.choice;

/** 아직 정하지 않은 색. 모든 주석에 예외를 둔 색은 정한 것으로 본다. */
export const openColors = (mapping: Mapping, annotations: readonly Annotation[]): string[] => [
  ...new Set(annotations.filter((a) => !isComplete(choiceFor(mapping, a))).map(colorOf)),
];

/** 옮기지 않기로 한 것과 자리를 못 찾은 것을 뺀 구간들. */
export const mappedSpans = (mapping: Mapping, anchored: readonly Anchored[]): Span[] =>
  anchored.flatMap((x) => {
    const choice = choiceFor(mapping, x.annotation);
    return choice && choice !== 'skip' ? toSpans(x.annotation.id, x.ranges) : [];
  });

export interface Converted {
  readonly doc: XmlDocument;
  readonly added: number;
  /** 이미 있던 태그와 엇갈려 붙이지 못한 주석(열린 문서에 가져올 때만 생긴다). */
  readonly blocked: readonly Annotation[];
}

/** 정해진 구간들을 문서의 덩이(기준 텍스트의 단위와 같은 차례)에 태그로 붙인다. */
export function convert(
  start: XmlDocument,
  spans: readonly Span[],
  annotations: readonly Annotation[],
  mapping: Mapping,
): Converted {
  const units = unitsOf(start).map((u) => u.el.key);
  const byId = new Map(annotations.map((a) => [a.id, a]));
  let doc = start;
  const blocked: Annotation[] = [];
  const made: { span: Span; key: number; memo: string }[] = [];
  // 바깥 것부터 붙이면 안쪽 것은 늘 그 안으로 들어간다.
  const order = [...spans].sort(
    (a, b) =>
      a.unit - b.unit ||
      b.end - b.start - (a.end - a.start) ||
      a.depth - b.depth ||
      a.start - b.start,
  );
  const withMemo = new Set<string>();
  for (const span of order) {
    const annotation = byId.get(span.annotationId);
    const unitKey = units[span.unit];
    const choice = annotation && choiceFor(mapping, annotation);
    if (!annotation || unitKey === undefined || !choice || choice === 'skip') continue;
    const result = addTag(doc, { ...choice, unitKey, start: span.start, end: span.end });
    if (!result.ok) {
      blocked.push(annotation);
      continue;
    }
    doc = result.doc;
    // 문단마다 나눈 주석의 메모는 첫 조각에만 단다.
    const memo = withMemo.has(annotation.id) ? '' : annotation.memo;
    withMemo.add(annotation.id);
    made.push({ span, key: result.key, memo });
  }
  // 메모의 번호(m1, m2 …)가 글의 차례를 따르도록 마지막에 단다.
  const reading = made.sort(
    (a, b) =>
      a.span.unit - b.span.unit ||
      a.span.start - b.span.start ||
      b.span.end - a.span.end ||
      a.span.depth - b.span.depth,
  );
  for (const { key, memo } of reading) if (memo) doc = setMemo(doc, key, memo);
  return { doc, added: made.length, blocked };
}

const describe = (choice: Choice | undefined): [string, string] =>
  choice === undefined
    ? ['', '']
    : choice === 'skip'
      ? ['(옮기지 않음)', '']
      : [choice.element, cleanValue(choice.type ?? '')];

/** 대응표를 표 파일로. 활동지 5-1과 같은 열이며, 예외는 그 색의 아래에 한 줄씩 적는다. */
export function mappingToCsv(mapping: Mapping, annotations: readonly Annotation[]): string {
  const rows = [['색', '뜻', '요소', 'type', '이유', '예외 본문']];
  for (const [color, row] of Object.entries(mapping.rows)) {
    rows.push([color, row.meaning, ...describe(row.choice), row.reason, '']);
    for (const a of annotations) {
      const own = mapping.exceptions[a.id];
      if (own && colorOf(a) === color) rows.push([color, '', ...describe(own), '', a.quote]);
    }
  }
  return formatCsv(rows);
}
