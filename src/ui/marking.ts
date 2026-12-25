/** 스키마 표로 표시하는 두 칸(메뉴, 옆 칸)이 함께 쓰는 것. */
import {
  choicesOf,
  isBarePointer,
  rowFor,
  type Category,
  type Choice,
  type SchemaTable,
} from '../core/schema-table/table.ts';
import { ensureId, type Mark } from '../core/schema-table/marks.ts';
import type { XmlDocument } from '../core/xml/tree.ts';

/** 본문에서 단위를 하나 누르게 하고, 누른 단위의 key를 돌려준다. */
export type Aim = (done: (unitKey: number) => void) => void;

export const choiceKey = (c: Choice): string => `${c.row.id}/${c.type ?? ''}`;
export const findChoice = (table: SchemaTable, key: string | undefined): Choice | undefined =>
  choicesOf(table).find((c) => choiceKey(c) === key);

/** 이 범주는 가리킬 단위를 골라야 한다. */
export const needsTarget = (row: Category | undefined): boolean => row?.kind === 'pointer';

export const markChoice = (table: SchemaTable, mark: Mark): Choice | undefined => {
  const row = rowFor(table, mark);
  return row && { row, type: isBarePointer(row) ? undefined : mark.type };
};

/** 고른 단위의 번호표. 없으면 붙인다. */
export const withTarget = (
  doc: XmlDocument,
  key: number | undefined,
): { doc: XmlDocument; id: string | undefined } =>
  key === undefined ? { doc, id: undefined } : ensureId(doc, key);
