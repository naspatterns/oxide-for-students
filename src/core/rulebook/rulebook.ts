/**
 * 규칙서: 학생이 다른 편집기로 쓰는 마크다운 파일. 이 앱은 양식을 만들어 주고, 읽어서 보여 주고,
 * 꾸러미에 넣고, "결정의 기록"에 붙여 넣을 한 줄을 만들어 준다. 파일을 대신 고치지 않는다.
 */
import { usableRows, type SchemaTable } from '../schema-table/table.ts';
import { formatValues } from '../schema-table/table.ts';

export interface Decision {
  /** "발언 12" */
  readonly place: string;
  readonly quote: string;
  readonly decision: string;
  readonly reason: string;
  /** YYYY-MM-DD */
  readonly date: string;
}

const cell = (value: string) => value.replace(/\s+/g, ' ').trim().replaceAll('|', '\\|');

/** 표의 한 줄. 차례는 교안의 양식(위치, 구절, 내린 결정, 이유, 날짜)과 같다. */
export const decisionLine = (d: Decision): string =>
  `| ${[d.place, `“${d.quote}”`, d.decision, d.reason, d.date].map(cell).join(' | ')} |`;

export const DECISION_HEADING = `| 위치 | 구절 | 결정 | 이유 | 날짜 |
| --- | --- | --- | --- | --- |`;

/** 규칙서_1판.md의 양식(7주차 보충자료 다). 스키마 표에 적은 정의와 예를 옮겨 둔다. */
export function rulebookTemplate(table: SchemaTable): string {
  const categories = usableRows(table).map((r) =>
    [
      `### ${r.name.trim()}`,
      '',
      `- 정의: ${cell(r.definition)}`,
      ...(r.types.length > 1 ? [`- 값: ${formatValues(r.types)}`] : []),
      ...(r.subtypes.length > 0 ? [`- 세부 분류: ${formatValues(r.subtypes)}`] : []),
      '- 표시하는 경우: ',
      '- 비슷하지만 표시하지 않는 경우: ',
      `- 예: ${cell(r.example)}`,
      '',
    ].join('\n'),
  );
  return [
    '# 규칙서 1판',
    '',
    '## 물음',
    '',
    '',
    '## 범주별 기준',
    '',
    ...(categories.length > 0
      ? categories
      : [
          '### (범주의 이름)',
          '',
          '- 정의: ',
          '- 표시하는 경우: ',
          '- 비슷하지만 표시하지 않는 경우: ',
          '- 예: ',
          '',
        ]),
    '## 구간의 범위',
    '',
    '',
    '## 결정의 기록',
    '',
    DECISION_HEADING,
    '',
    '## 확신의 정도',
    '',
    '낮음으로 표시하는 경우: ',
    '',
    '## 이번 판에서 바뀐 것',
    '',
    '',
  ].join('\n');
}

/** "규칙서_2판.md" 가운데 가장 뒤의 판. */
export function latestRulebook(names: readonly string[]): string | undefined {
  const edition = (name: string) => Number(/(\d+)\s*판/.exec(name)?.[1] ?? 0);
  return names
    .filter((n) => /\.(md|txt)$/i.test(n) && n.includes('규칙서'))
    .sort((a, b) => edition(b) - edition(a) || (a < b ? 1 : -1))[0];
}

/** 규칙서에서 이 범주를 다룬 대목(제목부터 다음 제목까지). 없으면 빈 글. */
export function rulesFor(source: string, name: string): string {
  const lines = source.split('\n');
  const wanted = name.replace(/\s/g, '');
  const level = (line: string) => /^(#{1,6})\s/.exec(line)?.[1]?.length ?? 0;
  const at = lines.findIndex(
    (l) => wanted !== '' && level(l) > 0 && l.replace(/[\s#]/g, '').includes(wanted),
  );
  if (at < 0) return '';
  const own = level(lines[at] ?? '');
  const end = lines.findIndex((l, i) => i > at && level(l) > 0 && level(l) <= own);
  return lines
    .slice(at, end < 0 ? undefined : end)
    .join('\n')
    .trim();
}

export type RuleBlock =
  | { readonly kind: 'heading'; readonly level: number; readonly text: string }
  | { readonly kind: 'text'; readonly text: string }
  | { readonly kind: 'list'; readonly items: readonly string[] }
  | { readonly kind: 'table'; readonly rows: readonly (readonly string[])[] };

/** 읽는 화면에 쓸 만큼만 마크다운을 알아본다: 제목, 목록, 표, 문단. */
export function readMarkdown(source: string): RuleBlock[] {
  const blocks: RuleBlock[] = [];
  const plain = (s: string) => s.replace(/\*\*(.+?)\*\*/g, '$1').trim();
  let last: 'list' | 'table' | 'text' | '' = '';
  for (const line of source.split('\n')) {
    const previous = blocks.at(-1);
    const heading = /^(#{1,6})\s+(.*)$/.exec(line);
    const item = /^\s*(?:[-*+]|\d+[.)])\s+(.*)$/.exec(line);
    const row = /^\s*\|(.*)\|\s*$/.exec(line);
    if (line.trim() === '') last = '';
    else if (heading) {
      blocks.push({
        kind: 'heading',
        level: heading[1]?.length ?? 1,
        text: plain(heading[2] ?? ''),
      });
      last = '';
    } else if (row) {
      const cells = (row[1] ?? '').split(/(?<!\\)\|/).map((c) => plain(c.replaceAll('\\|', '|')));
      if (cells.every((c) => /^:?-+:?$/.test(c))) continue;
      if (last === 'table' && previous?.kind === 'table')
        blocks[blocks.length - 1] = { kind: 'table', rows: [...previous.rows, cells] };
      else blocks.push({ kind: 'table', rows: [cells] });
      last = 'table';
    } else if (item) {
      const words = plain(item[1] ?? '');
      if (last === 'list' && previous?.kind === 'list')
        blocks[blocks.length - 1] = { kind: 'list', items: [...previous.items, words] };
      else blocks.push({ kind: 'list', items: [words] });
      last = 'list';
    } else {
      if (last === 'text' && previous?.kind === 'text')
        blocks[blocks.length - 1] = { kind: 'text', text: `${previous.text}\n${plain(line)}` };
      else blocks.push({ kind: 'text', text: plain(line) });
      last = 'text';
    }
  }
  return blocks;
}
