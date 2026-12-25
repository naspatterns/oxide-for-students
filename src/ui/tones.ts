import type { Mark } from '../core/schema-table/marks.ts';

/** 발언 하나에 종류와 겨냥이 함께 붙으므로 무엇인지까지 적어 가른다. */
export const toneKey = (m: Pick<Mark, 'key' | 'scope' | 'kind'>): string =>
  m.scope === 'unit' ? `${m.key}/${m.kind}` : String(m.key);
