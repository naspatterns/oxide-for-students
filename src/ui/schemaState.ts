/** 지금 쓰는 스키마 표와 규칙서. 문서가 아니라 프로젝트에 속하므로 문서를 바꾸어 열어도 그대로다. */
import { readTable, tableToCsv } from '../core/schema-table/csv.ts';
import { EMPTY_TABLE, type SchemaTable } from '../core/schema-table/table.ts';
import { loadSchema, saveSchema } from '../platform/storage.ts';
import type { RulebookFile } from './Rulebook.tsx';

export const TABLE_NAME = '스키마표.csv';

export interface SchemaState {
  readonly table: SchemaTable;
  readonly name: string;
  readonly handle?: FileSystemFileHandle | undefined;
  readonly saved: boolean;
  /** 고치기 전의 표들. 되돌리기와, 이름만 바꾼 것을 알아보는 데 쓴다. */
  readonly past: readonly SchemaTable[];
  readonly kept: readonly string[];
  readonly rulebook?:
    (RulebookFile & { readonly handle?: FileSystemFileHandle | undefined }) | undefined;
}
const LIMIT = 60;

export function loadSchemaState(): SchemaState {
  const stored = loadSchema();
  const file = stored ? readTable(stored.csv) : undefined;
  return {
    table: file?.ok ? file.table : EMPTY_TABLE,
    name: stored?.name || TABLE_NAME,
    saved: stored?.saved ?? true,
    past: [],
    kept: stored?.kept ?? [],
    rulebook: stored?.rulebook,
  };
}
export const storeSchemaState = (s: SchemaState): boolean =>
  saveSchema({
    csv: tableToCsv(s.table),
    name: s.name,
    saved: s.saved,
    kept: s.kept,
    ...(s.rulebook ? { rulebook: { name: s.rulebook.name, text: s.rulebook.text } } : {}),
  });

export const changeTable = (s: SchemaState, table: SchemaTable): SchemaState => ({
  ...s,
  table,
  saved: false,
  past: [...s.past, s.table].slice(-LIMIT),
});
export const undoTable = (s: SchemaState): SchemaState => {
  const table = s.past.at(-1);
  return table ? { ...s, table, saved: false, past: s.past.slice(0, -1) } : s;
};
/** 파일로 저장하지 않은 표가 있다. 다른 표가 저절로 이것을 덮지 않게 한다. */
export const isUnsaved = (s: SchemaState): boolean => !s.saved && s.table.rows.length > 0;
