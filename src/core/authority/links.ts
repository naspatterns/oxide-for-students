/** 표시와 대상을 잇고 센다. 모두 표시 목록(records)에서 나온다. */
import type { MarkRecord } from '../records/records.ts';
import type { Section } from '../sections/sections.ts';
import type { XmlDocument } from '../xml/tree.ts';
import { canLink } from '../tei/elements.ts';
import { entriesOf, setLinks, suits, tidy, type Entry } from './authority.ts';

export interface NameGroup {
  readonly name: string;
  readonly records: readonly MarkRecord[];
}
/** 이름 모아 보기: 한 범주의 구절을 글자가 같은 것끼리. 많은 것부터, 같으면 나온 차례대로. */
export function namesIn(records: readonly MarkRecord[], category: string): NameGroup[] {
  const groups = new Map<string, MarkRecord[]>();
  for (const r of records) {
    if (r.category !== category || r.quote === '') continue;
    const name = tidy(r.quote);
    const known = groups.get(name);
    if (known) known.push(r);
    else groups.set(name, [r]);
  }
  return [...groups]
    .map(([name, list]) => ({ name, records: list }))
    .sort((a, b) => b.records.length - a.records.length);
}

export const linkable = (records: readonly MarkRecord[]): MarkRecord[] =>
  records.filter((r) => r.quote !== '' && canLink(r.mark.element));
/** 아무 대상도 가리키지 않는 표시. */
export const unlinked = (records: readonly MarkRecord[]): MarkRecord[] =>
  linkable(records).filter((r) => r.targets.length === 0);

/** 이 표시의 글자를 이름으로 묶은 항목들. */
export function ownersOf(entries: readonly Entry[], r: MarkRecord): Entry[] {
  const name = tidy(r.quote);
  return entries.filter(
    (e) => suits(e.kind, r.mark.element) && (e.name === name || e.names.includes(name)),
  );
}

/** 한꺼번에 연결하기: 묶인 이름과 글자가 같은 표시만. 이미 연결된 것은 건드리지 않는다. */
export function linkAll(
  doc: XmlDocument,
  records: readonly MarkRecord[],
): { readonly doc: XmlDocument; readonly linked: number } {
  const entries = entriesOf(doc);
  let next = doc;
  let linked = 0;
  for (const r of unlinked(records)) {
    const [owner, other] = ownersOf(entries, r);
    // 둘 이상이면 문맥을 읽어야 하므로 고르지 않는다.
    if (!owner || other) continue;
    next = setLinks(next, r.mark.key, [owner.id]);
    linked++;
  }
  return { doc: next, linked };
}

export interface TargetCount {
  readonly id: string;
  /** 전거 표에 없는 식별자이면 없다. */
  readonly entry: Entry | undefined;
  readonly count: number;
}
/** 대상별 횟수. 두 대상을 가리키는 표시는 양쪽에 한 번씩 센다. */
export function countTargets(
  records: readonly MarkRecord[],
  entries: readonly Entry[],
  skipLow = false,
): TargetCount[] {
  const used = skipLow ? records.filter((r) => r.mark.cert !== 'low') : records;
  const ids = [...new Set([...entries.map((e) => e.id), ...records.flatMap((r) => r.targets)])];
  return ids.map((id) => ({
    id,
    entry: entries.find((e) => e.id === id),
    count: used.filter((r) => r.targets.includes(id)).length,
  }));
}

/** 전거 표의 "다른 이름들": 묶은 이름과, 하나씩 연결한 구절. 여러 대상을 함께 가리킨 구절에는 "(함께)"를 붙인다. */
export function otherNames(entry: Entry, records: readonly MarkRecord[]): string[] {
  const out = new Set(entry.names);
  for (const r of records) {
    if (!r.targets.includes(entry.id)) continue;
    const name = tidy(r.quote);
    if (name === entry.name || entry.names.includes(name)) continue;
    out.add(r.targets.length > 1 ? `${name}(함께)` : name);
  }
  return [...out];
}

export type RelationUnit = '문단' | '구획';
export interface Relation {
  readonly a: string;
  readonly b: string;
  readonly count: number;
}
/** 한 단위 안에 함께 나타난 두 대상. 단위마다 한 번만 센다. */
export function relations(
  records: readonly MarkRecord[],
  entries: readonly Entry[],
  sections: readonly Section[],
  unit: RelationUnit,
): Relation[] {
  const ids = countTargets(records, entries).map((t) => t.id);
  const places = new Map<string, Set<string>>();
  for (const r of records) {
    if (unit === '구획' && sections.length > 0 && r.section === '') continue;
    const place = unit === '문단' ? String(r.line) : r.section;
    const here = places.get(place) ?? new Set();
    for (const t of r.targets) here.add(t);
    places.set(place, here);
  }
  return ids.flatMap((a, i) =>
    ids.slice(i + 1).flatMap((b) => {
      const count = [...places.values()].filter((p) => p.has(a) && p.has(b)).length;
      return count > 0 ? [{ a, b, count }] : [];
    }),
  );
}
