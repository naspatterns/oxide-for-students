/** 주석의 자리를 기준 텍스트에서 확인하고, 어긋났으면 본문으로 다시 찾는다. */
import { placeInUnit, type BaseText } from '../base/baseText.ts';
import type { Annotation } from './types.ts';

export interface UnitRange {
  readonly unit: number;
  /** 단위 본문의 UTF-16 순번. */
  readonly start: number;
  readonly end: number;
}
export interface Anchored {
  readonly annotation: Annotation;
  /** exact: 적힌 자리 그대로 / moved: 본문으로 다시 찾음 / missing: 찾지 못함 */
  readonly status: 'exact' | 'moved' | 'missing';
  /** 옮긴 글자 수(moved일 때). */
  readonly shift: number;
  /** 단위마다 하나. 문단을 걸치면 둘 이상. */
  readonly ranges: readonly UnitRange[];
}

/** 비교용 글: NFC로 맞추고 빈칸을 뺀다. at[i]는 원래 글의 코드 포인트 순번. */
interface Comparable {
  readonly value: string;
  readonly from: readonly number[];
  readonly to: readonly number[];
}
function comparable(points: readonly string[]): Comparable {
  let value = '';
  const from: number[] = [];
  const to: number[] = [];
  for (let i = 0; i < points.length;) {
    let j = i + 1;
    // 첫가끝 자모와 결합 부호는 앞 글자와 한 덩이다(맥에서 NFD로 저장된 글).
    while (j < points.length && /[\p{M}\u1160-\u11FF]/u.test(points[j] ?? '')) j++;
    const cluster = points.slice(i, j).join('').normalize('NFC').replace(/\s/g, '');
    for (let k = 0; k < cluster.length; k++) {
      from.push(i);
      to.push(j);
    }
    value += cluster;
    i = j;
  }
  return { value, from, to };
}

export function anchorAll(base: BaseText, annotations: readonly Annotation[]): Anchored[] {
  const hay = comparable(base.points);
  type Hit = { start: number; end: number };
  const needles = annotations.map((a) => comparable(Array.from(a.quote)).value);

  const hits = annotations.map((a, i): Hit[] => {
    const needle = needles[i] ?? '';
    if (a.start >= 0 && a.end <= base.points.length && a.end > a.start) {
      const there = comparable(base.points.slice(a.start, a.end)).value;
      if (needle === '' || there === needle) return [{ start: a.start, end: a.end }];
    }
    if (needle === '') return [];
    const found: Hit[] = [];
    for (let at = hay.value.indexOf(needle); at >= 0; at = hay.value.indexOf(needle, at + 1)) {
      found.push({ start: hay.from[at] ?? 0, end: hay.to[at + needle.length - 1] ?? 0 });
    }
    return byContext(base, a, found);
  });

  // 자리가 하나로 정해진 주석들이 밀린 만큼을 자, 여러 곳에 나오는 말의 자리를 짐작하는 데 쓴다.
  const known = annotations.flatMap((a, i) => {
    const only = hits[i]?.length === 1 ? hits[i][0] : undefined;
    return only && a.start >= 0 ? [{ at: a.start, shift: only.start - a.start }] : [];
  });
  const expectedShift = (at: number) =>
    known.reduce<{ at: number; shift: number } | undefined>(
      (best, k) => (!best || Math.abs(k.at - at) < Math.abs(best.at - at) ? k : best),
      undefined,
    )?.shift ?? 0;

  return annotations.map((annotation, i): Anchored => {
    const found = hits[i] ?? [];
    const expected =
      annotation.start + (annotation.start >= 0 ? expectedShift(annotation.start) : 0);
    const best = found.reduce<Hit | undefined>(
      (b, h) => (!b || Math.abs(h.start - expected) < Math.abs(b.start - expected) ? h : b),
      undefined,
    );
    const ranges = best ? splitByUnit(base, best.start, best.end) : [];
    if (!best || ranges.length === 0)
      return { annotation, status: 'missing', shift: 0, ranges: [] };
    const shift = annotation.start >= 0 ? best.start - annotation.start : 0;
    const exact = annotation.start >= 0 && shift === 0;
    return { annotation, status: exact ? 'exact' : 'moved', shift, ranges };
  });
}

/** 앞뒤 글이 적혀 있으면(JSON) 그것과 맞는 자리만 남긴다. 맞는 곳이 없으면 모두 남긴다. */
function byContext<H extends { start: number; end: number }>(
  base: BaseText,
  a: Annotation,
  found: H[],
): H[] {
  if (found.length < 2 || (!a.prefix && !a.suffix)) return found;
  const flat = (s: string) => comparable(Array.from(s)).value;
  const prefix = flat(a.prefix ?? '');
  const suffix = flat(a.suffix ?? '');
  const width = 64;
  const kept = found.filter(
    (h) =>
      flat(base.points.slice(Math.max(0, h.start - width), h.start).join('')).endsWith(prefix) &&
      flat(base.points.slice(h.end, h.end + width).join('')).startsWith(suffix),
  );
  return kept.length > 0 ? kept : found;
}

function splitByUnit(base: BaseText, start: number, end: number): UnitRange[] {
  return base.units.flatMap((u, unit): UnitRange[] => {
    const from = Math.max(u.start, start);
    const to = Math.min(u.end, end);
    if (from >= to) return [];
    const range = { start: placeInUnit(base, unit, from), end: placeInUnit(base, unit, to) };
    const slice = u.text.slice(range.start, range.end);
    const s = range.start + (slice.length - slice.trimStart().length);
    const e = range.end - (slice.length - slice.trimEnd().length);
    return s < e ? [{ unit, start: s, end: e }] : [];
  });
}
