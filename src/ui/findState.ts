import type { Hit } from '../core/search/search.ts';

export interface FindState {
  readonly query: string;
  readonly regex: boolean;
  /** 정하지 않았으면 찾은 말에 어울리는 범주를 스스로 고른다. */
  readonly category: string | undefined;
  readonly only: boolean;
  /** 지금 보고 있는 자리. */
  readonly at: string | undefined;
}
export const EMPTY_FIND: FindState = {
  query: '',
  regex: false,
  category: undefined,
  only: false,
  at: undefined,
};
export const hitId = (h: Pick<Hit, 'line' | 'start'>): string => `${h.line}:${h.start}`;
