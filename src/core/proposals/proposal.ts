/**
 * 제안 검토: 한쪽이 제안하고 저자가 확정한다. 짝의 의견(10주차)과 AI의 제안(11주차)이 같은 모양이다.
 * 정하기 전의 제안은 문서에 들어가지 않는다.
 */
import { lineId } from '../records/records.ts';
import type { SharedMark } from '../review/annotations.ts';
import {
  isBarePointer,
  typesOf,
  usableRows,
  type Choice,
  type SchemaTable,
} from '../schema-table/table.ts';
import { cleanValue } from '../tei/elements.ts';
import { unitsOf, type Unit } from '../tei/units.ts';
import type { XmlDocument } from '../xml/tree.ts';
import type { Proposer } from './provenance.ts';

export type Kind = '빠뜨림' | '범주' | '범위';
/** 카드가 되지 못하고 따로 모이는 까닭. */
export type Aside =
  '이미 표시함' | '본문에서 찾지 못함' | '스키마 표에 없는 범주' | '되풀이된 제안';
export type Result = '받아들임' | '고쳐서 받아들임' | '받아들이지 않음' | '보류';

export interface Range {
  readonly start: number;
  readonly end: number;
}
export interface Decision {
  readonly result: Result;
  readonly reason: string;
  /** 고쳐서 받아들인 내용: "구절: … / 범주: …" */
  readonly changed: string;
  /** 이 결정으로 붙은 표시의 자리. */
  readonly at?:
    | {
        readonly source: string;
        readonly range: Range;
        readonly quote: string;
        readonly element: string;
      }
    | undefined;
}
export interface Proposal {
  readonly id: string;
  readonly kind: Kind;
  /** 문단의 번호(제안에 적힌 그대로). */
  readonly paragraph: string;
  /** 줄의 번호표. 문단을 찾지 못했으면 빈 글. */
  readonly source: string;
  /** 줄 안의 자리(UTF-16). */
  readonly range?: Range;
  readonly quote: string;
  readonly category: string;
  readonly cert: string;
  readonly reason: string;
  /** 고치자고 하는, 이미 있는 표시의 자리. */
  readonly about?: Range & { readonly element: string; readonly category: string };
  readonly aside?: Aside | undefined;
  /** 곁에 적어 둘 말. 예: "3번 문단에 같은 글이 있습니다." */
  readonly hint?: string;
  readonly decision?: Decision | undefined;
  /** 보류했다가 다시 정하는 것. 요청문의 "어려웠던 예"가 된다. */
  readonly wasHeld?: boolean;
}
export interface Round {
  readonly id: string;
  /** 본문 글자의 지문. 어느 문서의 제안인지 이것으로 안다. */
  readonly document: string;
  readonly section: string;
  readonly by: Proposer;
  /** 서비스와 모델, 또는 짝의 별명. */
  readonly who: string;
  /** 요청 방식. */
  readonly way: string;
  readonly date: string;
  readonly proposals: readonly Proposal[];
  /** 가져올 때 이 구획에 있던 나의 표시(AI에서 비롯된 것은 뺀다). */
  readonly mine: readonly SharedMark[];
  /** 판정 기록 파일에서 다시 연 것. 가져올 때의 나의 표시를 알지 못한다. */
  readonly restored?: boolean;
  /** 짝의 총평. */
  readonly review?: {
    readonly agreed: number;
    readonly total: number;
    readonly unclear: string;
  };
}

/** 본문 글자의 지문. 빈칸은 세지 않는다. 구조를 바꾸거나 태그를 붙여도 그대로다. */
export function fingerprint(doc: XmlDocument): string {
  // 각주를 본문의 번호 뒤로 옮겨도 같은 글이 되도록 글자마다 세어 더한다.
  let a = 0;
  let b = 0;
  let n = 0;
  for (const u of unitsOf(doc)) {
    for (const c of u.text) {
      if (/\s/.test(c)) continue;
      const code = c.codePointAt(0) ?? 0;
      a = (a + Math.imul(code, 2654435761)) >>> 0;
      b = (b + Math.imul(code ^ (code << 7), 1597334677)) >>> 0;
      n++;
    }
  }
  return `${n}-${a.toString(36)}-${b.toString(36)}`;
}

export const isOpen = (p: Proposal): boolean => !p.aside && !p.decision;
export const openCount = (round: Round | undefined): number =>
  round?.proposals.filter(isOpen).length ?? 0;

/** 결정의 이름. 카드가 되지 못한 것은 그 까닭. */
export const outcomeOf = (p: Proposal): string =>
  p.aside ?? p.decision?.result ?? '아직 정하지 않음';

export const countOf = (round: Round, outcome: string): number =>
  round.proposals.filter((p) => outcomeOf(p) === outcome).length;

/** 줄의 번호표 → 줄. 번호표가 없는 줄은 놓인 차례로 부른다. */
export const linesById = (doc: XmlDocument): ReadonlyMap<string, Unit> =>
  new Map(unitsOf(doc).map((u, i) => [lineId(u.el, i), u]));

export interface Place extends Range {
  readonly line: Unit;
}
/** 지금 문서에서 이 구간의 자리. 문단을 나누어 자리가 밀렸으면 글로 다시 찾는다. */
export function placeOf(
  doc: XmlDocument,
  p: { readonly source: string; readonly quote: string; readonly range?: Range | undefined },
): Place | undefined {
  if (!p.range) return undefined;
  const line = linesById(doc).get(p.source);
  const { start, end } = p.range;
  if (line?.text.slice(start, end) === p.quote) return { line, start, end };
  const found = unitsOf(doc).flatMap((u) => {
    const at = u.text.indexOf(p.quote);
    return at < 0 ? [] : [{ line: u, start: at, end: at + p.quote.length }];
  });
  return found.length === 1 ? found[0] : undefined;
}

const plain = (s: string) =>
  cleanValue(s)
    .replace(/[*_`"'“”‘’<>〈〉《》「」『』[\]]/g, '')
    .toLowerCase();

/** 제안에 적힌 범주의 이름 → 표의 범주. "인용·직접", "인용/직접", "인용(직접)"이면 세부 분류까지. */
export function choiceFor(table: SchemaTable, name: string): Choice | undefined {
  const parts = name
    .split(/[·/(:：)]/)
    .map(plain)
    .filter(Boolean);
  const whole = plain(name);
  const [main = whole, sub] = parts;
  for (const wanted of [whole, main]) {
    if (!wanted) continue;
    for (const row of usableRows(table)) {
      // 가리킬 단위를 골라야 하는 범주는 제안만으로 붙일 수 없다.
      if (isBarePointer(row) || row.kind === 'pointer') continue;
      const types = typesOf(row);
      const type = types.find((t) => t !== undefined && plain(t) === wanted);
      const hit = type !== undefined || (types.length === 1 && plain(row.name) === wanted);
      if (!hit) continue;
      const subtype = sub && row.subtypes.find((s) => plain(s) === sub);
      return { row, type: type ?? types[0], ...(subtype ? { subtype } : {}) };
    }
  }
  return undefined;
}

export const updateProposal = (round: Round, id: string, change: Partial<Proposal>): Round => ({
  ...round,
  proposals: round.proposals.map((p) => (p.id === id ? { ...p, ...change } : p)),
});
