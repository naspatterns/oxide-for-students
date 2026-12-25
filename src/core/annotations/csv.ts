/** RFC 4180 꼴의 표 읽기와 쓰기. 엑셀이 저장한 쌍반점·탭 구분도 읽는다. */
export function parseCsv(source: string): string[][] {
  const value = source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const head = value.split('\n', 1)[0] ?? '';
  const delimiter = [',', '\t', ';'].reduce((best, d) =>
    head.split(d).length > head.split(best).length ? d : best,
  );
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < value.length; i++) {
    const c = value[i];
    if (quoted) {
      if (c === '"' && value[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"' && cell === '') quoted = true;
    else if (c === delimiter || c === '\n') {
      row.push(cell);
      cell = '';
      if (c === '\n') {
        rows.push(row);
        row = [];
      }
    } else cell += c;
  }
  if (cell !== '' || row.length > 0) rows.push([...row, cell]);
  return rows.filter((r) => r.some((x) => x.trim() !== ''));
}

const quote = (cell: string) => (/[",\r\n]/.test(cell) ? `"${cell.replaceAll('"', '""')}"` : cell);

/** 엑셀이 한글을 바로 알아보도록 BOM을 붙이고 CRLF로 줄을 나눈다. */
export const formatCsv = (rows: readonly (readonly string[])[], bom = true): string =>
  (bom ? '\uFEFF' : '') + rows.map((r) => r.map(quote).join(',') + '\r\n').join('');
