/**
 * 태그로 그대로 옮길 수 없는 구간 찾기와, 학생이 고른 처리의 적용.
 * 서로 온전히 품는 구간은 묻지 않는다. 답은 차례대로 쌓이며, 마지막 답을 빼면 되돌아간다.
 */
import type { UnitRange } from './anchor.ts';

export interface Span extends UnitRange {
  readonly id: string;
  readonly annotationId: string;
  /** 같은 구간에 둘이 놓일 때의 차례. 작은 쪽이 바깥. */
  readonly depth: number;
}

export type Question =
  | { readonly kind: 'paragraph'; readonly annotationId: string; readonly parts: readonly Span[] }
  /** a가 먼저 시작한다. */
  | { readonly kind: 'crossing'; readonly a: Span; readonly b: Span }
  | { readonly kind: 'same'; readonly a: Span; readonly b: Span };

export type Answer =
  | 'split'
  | 'first-part'
  | 'last-part'
  | 'drop'
  | 'shrink-a'
  | 'shrink-b'
  | 'widen-a'
  | 'widen-b'
  | 'a-outside'
  | 'b-outside'
  | 'only-a'
  | 'only-b';

export const ANSWERS: Readonly<Record<Question['kind'], readonly Answer[]>> = {
  paragraph: ['split', 'first-part', 'last-part', 'drop'],
  crossing: ['shrink-a', 'shrink-b', 'widen-a', 'widen-b', 'only-a', 'only-b'],
  same: ['a-outside', 'b-outside', 'only-a', 'only-b'],
};

export const toSpans = (annotationId: string, ranges: readonly UnitRange[]): Span[] =>
  ranges.map((r, i) => ({ ...r, id: `${annotationId}.${i + 1}`, annotationId, depth: 0 }));

interface State {
  readonly spans: readonly Span[];
  /** "문단마다 나누기"를 고른 주석. */
  readonly split: ReadonlySet<string>;
}

function questions({ spans, split }: State): Question[] {
  const out: Question[] = [];
  const parts = new Map<string, Span[]>();
  for (const s of spans) parts.set(s.annotationId, [...(parts.get(s.annotationId) ?? []), s]);
  for (const [annotationId, list] of parts) {
    if (list.length > 1 && !split.has(annotationId)) {
      out.push({ kind: 'paragraph', annotationId, parts: list });
    }
  }
  const sorted = [...spans].sort((x, y) => x.unit - y.unit || x.start - y.start || y.end - x.end);
  for (const [i, a] of sorted.entries()) {
    for (const b of sorted.slice(i + 1)) {
      if (b.unit !== a.unit || b.start >= a.end) break;
      if (a.start === b.start && a.end === b.end) {
        if (a.depth === b.depth) out.push({ kind: 'same', a, b });
      } else if (a.start < b.start && a.end < b.end) out.push({ kind: 'crossing', a, b });
    }
  }
  return out;
}

function answer(state: State, q: Question, choice: Answer): State {
  const change = (fn: (s: Span) => Span | null): State => ({
    ...state,
    spans: state.spans.flatMap((s) => fn(s) ?? []),
  });
  if (q.kind === 'paragraph') {
    if (choice === 'split') return { ...state, split: new Set([...state.split, q.annotationId]) };
    const keep =
      choice === 'first-part' ? q.parts[0] : choice === 'last-part' ? q.parts.at(-1) : null;
    return change((s) => (s.annotationId !== q.annotationId || s.id === keep?.id ? s : null));
  }
  const { a, b } = q;
  switch (choice) {
    case 'shrink-a':
      return change((s) => (s.id === a.id ? { ...s, end: b.start } : s));
    case 'shrink-b':
      return change((s) => (s.id === b.id ? { ...s, start: a.end } : s));
    case 'widen-a':
      return change((s) => (s.id === a.id ? { ...s, end: b.end } : s));
    case 'widen-b':
      return change((s) => (s.id === b.id ? { ...s, start: a.start } : s));
    case 'a-outside':
      return change((s) => (s.id === b.id ? { ...s, depth: a.depth + 1 } : s));
    case 'b-outside':
      return change((s) => (s.id === a.id ? { ...s, depth: b.depth + 1 } : s));
    case 'only-a':
      return change((s) => (s.id === b.id ? null : s));
    case 'only-b':
      return change((s) => (s.id === a.id ? null : s));
    default:
      return state;
  }
}

export interface Resolved {
  readonly spans: readonly Span[];
  /** 지금 물어볼 것. 없으면 모두 정해졌다. */
  readonly question: Question | undefined;
  readonly remaining: number;
}

export function resolve(initial: readonly Span[], answers: readonly Answer[]): Resolved {
  let state: State = { spans: initial, split: new Set() };
  let open = questions(state);
  for (const choice of answers) {
    const q = open[0];
    if (!q) break;
    state = answer(state, q, choice);
    open = questions(state);
  }
  return { spans: state.spans, question: open[0], remaining: open.length };
}

/** 답을 고르기 전에 결과를 미리 보여 주는 데 쓴다. */
export function preview(q: Question, choice: Answer): readonly Span[] {
  const spans = q.kind === 'paragraph' ? q.parts : [q.a, q.b];
  return answer({ spans, split: new Set() }, q, choice).spans;
}
