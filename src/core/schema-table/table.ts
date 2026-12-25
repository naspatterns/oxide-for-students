/** 스키마 표: 한 행이 범주 하나. 형식 명세는 docs/형식/스키마표.md. */
import { cleanValue, elementInfo, isUnitElement, usesAna } from '../tei/elements.ts';

/** values: 값 목록에서 고름 / pointer: 다른 단위를 가리킴 */
export type AttributeKind = 'values' | 'pointer';

export interface Category {
  /** 화면에서 행을 알아보는 번호. 파일에는 적지 않는다. */
  readonly id: number;
  readonly name: string;
  readonly element: string;
  readonly kind: AttributeKind;
  readonly types: readonly string[];
  readonly subtypes: readonly string[];
  readonly definition: string;
  readonly example: string;
  /** 엑셀에서 더한 열의 내용. 고치지 않고 그대로 돌려준다. */
  readonly extra: readonly string[];
}
export interface SchemaTable {
  readonly rows: readonly Category[];
  readonly extraColumns: readonly string[];
}
export const EMPTY_TABLE: SchemaTable = { rows: [], extraColumns: [] };

let nextId = 1;
export const newCategory = (fields: Partial<Omit<Category, 'id'>> = {}): Category => ({
  name: '',
  element: '',
  kind: 'values',
  types: [],
  subtypes: [],
  definition: '',
  example: '',
  extra: [],
  ...fields,
  id: nextId++,
});

/** 값의 목록을 적은 한 칸. "질문 / 답변 / 진술" */
export const SEPARATOR = ' / ';
export function parseValues(cell: string): string[] {
  const values = cell
    // 교안의 표처럼 덧붙인 풀이는 값이 아니다.
    .replace(/\((?:없음|ana 속성에 기록)\)/g, '')
    .split(/[/|,;\n]/)
    .map(cleanValue)
    .filter((v) => v !== '' && v !== '-');
  return [...new Set(values)];
}
export const formatValues = (values: readonly string[]): string => values.join(SEPARATOR);

/** 어떤 단위를 가리킬 뿐 스스로 이름이 없는 범주(발언의 "겨냥"). */
export const isBarePointer = (row: Category): boolean =>
  row.kind === 'pointer' && isUnitElement(row.element);

/**
 * 이 범주가 문서에 적는 값들. undefined는 요소만 쓰고 값을 적지 않는다는 뜻이다.
 * 값을 비워 두면, 이름 없이는 뜻을 알 수 없는 곳에서는 범주의 이름이 값이 된다.
 */
export function typesOf(row: Category): readonly (string | undefined)[] {
  if (isBarePointer(row)) return [undefined];
  if (row.types.length > 0) return row.types;
  const named = row.element === 'seg' || usesAna(row.element) || row.subtypes.length > 0;
  return [named ? cleanValue(row.name) || undefined : undefined];
}

export type RowProblem = 'name' | 'element' | 'unsupported' | 'same' | 'second-pointer';

/** 메뉴에 놓을 수 없는 까닭. 없으면 undefined. 같은 것이 두 번 나오면 앞의 행만 놓인다. */
export function problemOf(table: SchemaTable, row: Category): RowProblem | undefined {
  if (row.name.trim() === '') return 'name';
  if (row.element === '') return 'element';
  const span = row.element !== 'note' && elementInfo(row.element) !== undefined;
  if (!span && !isUnitElement(row.element)) return 'unsupported';
  const before = table.rows
    .slice(0, table.rows.indexOf(row))
    .filter((r) => r.element === row.element && r.name.trim() !== '');
  if (isBarePointer(row)) return before.some(isBarePointer) ? 'second-pointer' : undefined;
  const mine = typesOf(row);
  return before.some((r) => !isBarePointer(r) && typesOf(r).some((t) => mine.includes(t)))
    ? 'same'
    : undefined;
}

/** 태깅 메뉴에 놓이는 행. */
export const usableRows = (table: SchemaTable): readonly Category[] =>
  table.rows.filter((r) => problemOf(table, r) === undefined);

/** 메뉴에서 고를 수 있는 한 가지. */
export interface Choice {
  readonly row: Category;
  readonly type: string | undefined;
  readonly subtype?: string;
}
export const choicesOf = (table: SchemaTable): Choice[] =>
  usableRows(table).flatMap((row) => typesOf(row).map((type) => ({ row, type })));

/** 화면에서 부르는 이름. 값이 여럿인 범주는 값으로, 하나뿐이면 범주의 이름으로 부른다. */
export function choiceLabel({ row, type, subtype }: Choice): string {
  const main = type && row.types.length > 1 ? type : row.name.trim();
  return subtype ? `${main}·${subtype}` : main;
}

/** 표에서 이 (요소, 값)을 맡은 행. */
export const rowFor = (
  table: SchemaTable,
  mark: {
    readonly element: string;
    readonly kind: AttributeKind;
    readonly type?: string | undefined;
  },
): Category | undefined =>
  usableRows(table).find((row) => {
    if (row.element !== mark.element) return false;
    if (isUnitElement(row.element) && mark.kind === 'pointer') return isBarePointer(row);
    return !isBarePointer(row) && typesOf(row).includes(mark.type);
  });

/**
 * 표를 고친 뒤 옛 이름이 무엇이 되었는지. 같은 행에서 값 하나가 다른 값 하나로 바뀌었을 때만 안다.
 * 나누거나 합친 것은 짐작하지 않고 학생이 고른다.
 */
export function renamedTo(
  before: SchemaTable,
  after: SchemaTable,
  old: {
    readonly element: string;
    readonly kind: AttributeKind;
    readonly type?: string | undefined;
    readonly subtype?: string | undefined;
  },
): Choice | undefined {
  const was = rowFor(before, old);
  const now = was && usableRows(after).find((r) => r.id === was.id);
  if (!was || !now) return undefined;
  const swap = <T>(a: readonly T[], b: readonly T[], value: T): T | undefined => {
    if (b.includes(value)) return value;
    const gone = a.filter((x) => !b.includes(x));
    const fresh = b.filter((x) => !a.includes(x));
    return gone.length === 1 && fresh.length === 1 ? fresh[0] : undefined;
  };
  const type = swap(typesOf(was), typesOf(now), old.type);
  if (type === undefined && !typesOf(now).includes(undefined)) return undefined;
  if (old.subtype === undefined) return { row: now, type };
  const subtype = swap(was.subtypes, now.subtypes, old.subtype);
  return subtype ? { row: now, type, subtype } : undefined;
}
