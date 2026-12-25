/**
 * 두 사람의 표시 견주기.
 * 일치: 같은 자리, 같은 범주(요소와 값), 같은 세부 분류, 같은 대상.
 * 자리를 견줄 때 구간 앞뒤의 빈칸과 문장부호는 빼고 본다. 확신의 정도와 메모는 견주지 않고 보여 주기만 한다.
 */
import type { SharedMark } from './annotations.ts';
import { rowFor, type SchemaTable } from '../schema-table/table.ts';

export type PairKind =
  /** 일치 */
  | 'same'
  /** 같은 범주, 겹치지만 처음이나 끝이 다름 */
  | 'near-range'
  /** 같은 자리, 같은 범주, 세부 분류가 다름 */
  | 'near-subtype'
  /** 같은 자리(또는 절반 넘게 겹친 자리)에 다른 범주 */
  | 'other-category'
  /** 같은 단위에서 다른 단위를 가리킴 */
  | 'other-target'
  /** 한 사람만 표시함 */
  | 'only-mine'
  | 'only-theirs';

export interface Pair {
  readonly kind: PairKind;
  /** mine, theirs 배열에서의 차례. */
  readonly mine?: number;
  readonly theirs?: number;
}
export interface Comparison {
  /** 글의 차례대로. */
  readonly pairs: readonly Pair[];
  readonly same: number;
  readonly near: number;
  readonly differ: number;
}

export const isNear = (kind: PairKind): boolean => kind.startsWith('near');

interface Spot extends SharedMark {
  readonly index: number;
  readonly start: number;
  readonly end: number;
  readonly category: string;
}

const EDGE = /[\s\p{P}\p{S}]/u;
/** 앞뒤의 빈칸과 문장부호를 뺀 자리. 부호뿐인 구간은 그대로 둔다. */
function tight(mark: SharedMark): { start: number; end: number } {
  if (!mark.range) return { start: 0, end: 0 };
  const points = Array.from(mark.quote);
  let a = 0;
  let b = points.length;
  while (a < b && EDGE.test(points[a] ?? '')) a++;
  while (b > a && EDGE.test(points[b - 1] ?? '')) b--;
  return a < b ? { start: mark.range.start + a, end: mark.range.start + b } : mark.range;
}

export function compareMarks(
  mine: readonly SharedMark[],
  theirs: readonly SharedMark[],
  table: SchemaTable,
  /** 줄과 단위의 번호표를 글의 차례대로. */
  order: readonly string[] = [],
): Comparison {
  const spots = (marks: readonly SharedMark[]): Spot[] =>
    marks.map((m, index) => ({
      ...m,
      ...tight(m),
      index,
      category: [m.element, m.range ? '' : m.kind, m.type ?? ''].join('/'),
    }));
  const left = new Set(spots(mine));
  const right = new Set(spots(theirs));
  const pairs: Pair[] = [];

  const overlap = (a: Spot, b: Spot) =>
    a.range && b.range ? Math.max(0, Math.min(a.end, b.end) - Math.max(a.start, b.start)) : 0;
  const union = (a: Spot, b: Spot) => Math.max(a.end, b.end) - Math.min(a.start, b.start);
  const place = (a: Spot, b: Spot) => a.source === b.source && !a.range === !b.range;
  const spot = (a: Spot, b: Spot) => place(a, b) && a.start === b.start && a.end === b.end;
  const category = (a: Spot, b: Spot) => a.category === b.category;
  /** 발언 전체에는 여러 범주가 함께 붙는다. 표의 같은 행에 속한 값끼리만 서로 어긋난 것으로 본다. */
  const rival = (a: Spot, b: Spot) =>
    a.range !== undefined ||
    (a.kind === b.kind && a.element === b.element && rowFor(table, a)?.id === rowFor(table, b)?.id);

  /** 조건에 맞는 짝을 점수가 높은 것부터 맺는다. */
  const match = (
    test: (a: Spot, b: Spot) => boolean,
    kind: (a: Spot, b: Spot) => PairKind,
    score: (a: Spot, b: Spot) => number = () => 0,
  ) => {
    const found = [...left]
      .flatMap((a) => [...right].flatMap((b) => (test(a, b) ? [{ a, b, s: score(a, b) }] : [])))
      .sort((x, y) => y.s - x.s);
    for (const { a, b } of found) {
      if (!left.has(a) || !right.has(b)) continue;
      left.delete(a);
      right.delete(b);
      pairs.push({ kind: kind(a, b), mine: a.index, theirs: b.index });
    }
  };
  match(
    (a, b) => spot(a, b) && category(a, b) && a.subtype === b.subtype && a.target === b.target,
    () => 'same',
  );
  match(
    (a, b) => spot(a, b) && category(a, b),
    (a, b) => (a.target === b.target ? 'near-subtype' : 'other-target'),
  );
  match(
    (a, b) => place(a, b) && category(a, b) && overlap(a, b) > 0,
    () => 'near-range',
    (a, b) => overlap(a, b) / union(a, b),
  );
  match(
    (a, b) => spot(a, b) && rival(a, b),
    () => 'other-category',
  );
  match(
    (a, b) => place(a, b) && overlap(a, b) * 2 > union(a, b),
    () => 'other-category',
    (a, b) => overlap(a, b) / union(a, b),
  );
  for (const a of left) pairs.push({ kind: 'only-mine', mine: a.index });
  for (const b of right) pairs.push({ kind: 'only-theirs', theirs: b.index });

  // 표시는 글의 차례대로 온다. 단위 전체의 것이 먼저이고, 줄은 처음 나온 차례를 따른다.
  const sources = [...new Set([...order, ...[...mine, ...theirs].map((m) => m.source)])];
  const at = (p: Pair) => {
    const m = p.mine === undefined ? theirs[p.theirs ?? 0] : mine[p.mine];
    return m?.range
      ? [1, sources.indexOf(m.source), m.range.start, -m.range.end]
      : [0, sources.indexOf(m?.source ?? ''), 0, 0];
  };
  pairs.sort((p, q) => {
    const [a, b] = [at(p), at(q)];
    const i = a.findIndex((x, k) => x !== b[k]);
    return i < 0 ? 0 : (a[i] ?? 0) - (b[i] ?? 0);
  });
  const same = pairs.filter((p) => p.kind === 'same').length;
  const near = pairs.filter((p) => isNear(p.kind)).length;
  return { pairs, same, near, differ: pairs.length - same - near };
}
