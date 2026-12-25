/** 데이터 꺼내기: 표시목록, 전거표, 관계표(CSV)와 데이터.json. 형식 명세는 docs/형식/데이터_꺼내기.md. */
import { formatCsv } from '../annotations/csv.ts';
import type { Entry } from '../authority/authority.ts';
import {
  countTargets,
  otherNames,
  relations,
  type Relation,
  type RelationUnit,
} from '../authority/links.ts';
import type { MarkRecord } from '../records/records.ts';
import { lettersIn, type Section } from '../sections/sections.ts';

export interface Source {
  readonly title: string;
  readonly records: readonly MarkRecord[];
  readonly entries: readonly Entry[];
  readonly sections: readonly Section[];
}
export const FILES = {
  marks: '표시목록.csv',
  authority: '전거표.csv',
  relations: '관계표.csv',
  json: '데이터.json',
} as const;

/** 다른 단위를 가리키는 표시(겨냥)는 그 단위의 번호표가 대상이다. */
const pointed = (r: MarkRecord): string[] => [
  ...r.targets,
  ...(r.mark.target ? [r.mark.target] : []),
];
const row = (r: MarkRecord) => ({
  번호: r.number,
  구획: r.section,
  문단: r.paragraph,
  화자: r.speaker,
  범주: r.category,
  '세부 범주': r.subtype,
  구절: r.quote,
  '가리키는 대상': pointed(r),
  확신: r.cert,
  'AI 제안': r.ai,
});
export const MARK_COLUMNS = [
  '번호',
  '구획',
  '문단',
  '화자',
  '범주',
  '세부 범주',
  '구절',
  '가리키는 대상',
  '확신',
  'AI 제안',
] as const;

export const markRows = (s: Source): string[][] =>
  s.records.map((r) => {
    const x = row(r);
    return MARK_COLUMNS.map((c) => {
      const v = x[c];
      return typeof v === 'boolean'
        ? v
          ? '예'
          : '아니오'
        : typeof v === 'string'
          ? v
          : v.join(' ');
    });
  });
export const marksCsv = (s: Source, bom: boolean): string =>
  formatCsv([MARK_COLUMNS, ...markRows(s)], bom);

export function authorityRows(s: Source): string[][] {
  const counts = new Map(countTargets(s.records, s.entries).map((t) => [t.id, t.count]));
  return s.entries.map((e) => [
    e.id,
    e.name,
    e.kind,
    otherNames(e, s.records).join(' / '),
    e.note,
    e.outside,
    String(counts.get(e.id) ?? 0),
  ]);
}
export const authorityCsv = (s: Source, bom: boolean): string =>
  formatCsv(
    [
      ['식별자', '대표 이름', '종류', '다른 이름들', '설명', '바깥의 식별자', '나타난 횟수'],
      ...authorityRows(s),
    ],
    bom,
  );

const pairs = (s: Source, unit: RelationUnit) => relations(s.records, s.entries, s.sections, unit);
export const relationsCsv = (s: Source, unit: RelationUnit, bom: boolean): string =>
  formatCsv(
    [
      ['대상 1', '대상 2', '함께 나타난 횟수', '단위'],
      ...pairs(s, unit).map((r) => [r.a, r.b, String(r.count), unit]),
    ],
    bom,
  );

export function dataJson(s: Source): string {
  const counts = new Map(countTargets(s.records, s.entries).map((t) => [t.id, t.count]));
  const relation = (r: Relation) => ({
    '대상 1': r.a,
    '대상 2': r.b,
    '함께 나타난 횟수': r.count,
  });
  return (
    JSON.stringify(
      {
        형식: 'oxide-for-students/data',
        판: 1,
        제목: s.title,
        구획: s.sections.map((x) => ({
          이름: x.name,
          처음: x.from,
          끝: x.to,
          '글자 수': lettersIn(x),
        })),
        표시: s.records.map(row),
        전거: s.entries.map((e) => ({
          식별자: e.id,
          '대표 이름': e.name,
          종류: e.kind,
          '다른 이름들': otherNames(e, s.records),
          설명: e.note,
          '바깥의 식별자': e.outside,
          '나타난 횟수': counts.get(e.id) ?? 0,
        })),
        관계: { 문단: pairs(s, '문단').map(relation), 구획: pairs(s, '구획').map(relation) },
      },
      null,
      2,
    ) + '\n'
  );
}
