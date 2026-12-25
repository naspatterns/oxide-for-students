/** 스키마표.csv 읽기와 쓰기, 5주차의 대응표에서 시작하기. */
import { formatCsv, parseCsv } from '../annotations/csv.ts';
import { cleanValue, elementLabel } from '../tei/elements.ts';
import {
  formatValues,
  newCategory,
  parseValues,
  type AttributeKind,
  type Category,
  type SchemaTable,
} from './table.ts';

export const COLUMNS = [
  '범주',
  '요소',
  '속성의 종류',
  'type의 값',
  '세부 분류의 값',
  '정의',
  '예',
] as const;
export const KIND_LABELS: Readonly<Record<AttributeKind, string>> = {
  values: '값 목록에서 고름',
  pointer: '다른 단위를 가리킴',
};

type Field = 'name' | 'element' | 'kind' | 'types' | 'subtypes' | 'definition' | 'example';

/** 열은 이름으로 찾는다. 교안의 양식과 엑셀에서 조금 고친 이름도 알아본다. */
function fieldOf(header: string): Field | undefined {
  const h = header.normalize('NFC').toLowerCase().replace(/\s+/g, '');
  if (h === '범주' || h === '범주의이름') return 'name';
  if (h === '요소') return 'element';
  if (h.startsWith('속성') && h.includes('종류')) return 'kind';
  if (h.includes('subtype') || h.startsWith('세부분류')) return 'subtypes';
  if (h.startsWith('type')) return 'types';
  if (h === '정의') return 'definition';
  if (h === '예' || h === '예시') return 'example';
  return undefined;
}

export type TableFile =
  | { readonly ok: true; readonly table: SchemaTable; readonly from: 'schema' | 'mapping' }
  | { readonly ok: false; readonly message: string };

export function readTable(source: string): TableFile {
  const [header, ...lines] = parseCsv(source);
  if (!header) return { ok: false, message: '파일이 비어 있습니다.' };
  const names = header.map((h) => h.normalize('NFC').trim());
  if (names.includes('색') && names.includes('요소'))
    return { ok: true, table: fromMapping(names, lines), from: 'mapping' };

  const at = new Map<Field, number>();
  const others: number[] = [];
  for (const [i, h] of names.entries()) {
    const field = fieldOf(h);
    if (field && !at.has(field)) at.set(field, i);
    else if (h !== '') others.push(i);
  }
  if (!at.has('name') || !at.has('element')) {
    return {
      ok: false,
      message:
        '첫 줄에서 “범주”와 “요소” 열을 찾지 못했습니다. 스키마 표나 대응표를 저장한 CSV 파일인지 확인해 주세요.',
    };
  }
  const rows = lines.map((line) => {
    const cell = (field: Field) =>
      (line[at.get(field) ?? -1] ?? '').normalize('NFC').replaceAll('\r', '').trim();
    return newCategory({
      name: cell('name'),
      element: cell('element').replace(/[<>\s]/g, ''),
      kind: /가리|다른\s*단위/.test(cell('kind')) ? 'pointer' : 'values',
      types: parseValues(cell('types')),
      subtypes: parseValues(cell('subtypes')),
      definition: cell('definition'),
      example: cell('example'),
      extra: others.map((i) => line[i] ?? ''),
    });
  });
  return {
    ok: true,
    table: { rows, extraColumns: others.map((i) => names[i] ?? '') },
    from: 'schema',
  };
}

export const tableToCsv = (table: SchemaTable): string =>
  formatCsv([
    [...COLUMNS, ...table.extraColumns],
    ...table.rows.map((r) => [
      r.name,
      r.element,
      KIND_LABELS[r.kind],
      formatValues(r.types),
      formatValues(r.subtypes),
      r.definition,
      r.example,
      ...table.extraColumns.map((_, i) => r.extra[i] ?? ''),
    ]),
  ]);

/** 대응표의 한 행(색)이 범주 하나가 된다. 같은 이름으로 옮긴 색은 하나로 모은다. */
function fromMapping(names: readonly string[], lines: readonly (readonly string[])[]): SchemaTable {
  const rows: Category[] = [];
  for (const line of lines) {
    const cell = (name: string) => (line[names.indexOf(name)] ?? '').normalize('NFC').trim();
    const element = cell('요소');
    // 메모와 옮기지 않은 색은 범주가 아니다.
    if (element === '' || element === 'note' || element.startsWith('(')) continue;
    addUsed(rows, { element, type: cell('type') || undefined }, cell('뜻'), cell('예외 본문'));
  }
  return { rows, extraColumns: [] };
}

/** 문서에 이미 붙인 이름마다 범주 하나. 예는 그 이름을 붙인 첫 구절이다. */
export function fromUsedTags(
  used: readonly {
    readonly element: string;
    readonly type: string | undefined;
    readonly example: string;
  }[],
): SchemaTable {
  const rows: Category[] = [];
  for (const u of used) addUsed(rows, u, '', u.example);
  return { rows, extraColumns: [] };
}

function addUsed(
  rows: Category[],
  tag: { readonly element: string; readonly type: string | undefined },
  definition: string,
  example: string,
): void {
  const type = cleanValue(tag.type ?? '');
  const at = rows.findIndex((r) => r.element === tag.element && (r.types[0] ?? '') === type);
  const old = rows[at];
  if (old) {
    rows[at] = {
      ...old,
      definition: [old.definition, definition].filter(Boolean).join(SEP_DEFINITION),
      example: old.example || example,
    };
    return;
  }
  rows.push(
    newCategory({
      name: type || definition || elementLabel(tag.element) || tag.element,
      element: tag.element,
      types: type ? [type] : [],
      definition,
      example,
    }),
  );
}
const SEP_DEFINITION = ', ';
