import { parseCsv } from './csv.ts';
import { colorName, type Annotation, type AnnotationFile } from './types.ts';

/** 확장자가 아니라 내용을 보고 CSV와 JSON을 가린다. */
export function readAnnotations(source: string): AnnotationFile {
  const value = source.replace(/^\uFEFF/, '').trim();
  if (value === '') return { ok: false, message: '파일이 비어 있습니다.' };
  return /^[[{]/.test(value) ? readJson(value) : readCsv(value);
}

const COLUMNS = ['시작', '끝', '본문', '색', '메모', '작성자', '시각'] as const;

function readCsv(value: string): AnnotationFile {
  const [head = [], ...rows] = parseCsv(value);
  const names = head.map((h) => h.normalize('NFC').trim());
  const at = Object.fromEntries(COLUMNS.map((c) => [c, names.indexOf(c)])) as Record<
    (typeof COLUMNS)[number],
    number
  >;
  if (at['본문'] < 0 && (at['시작'] < 0 || at['끝'] < 0)) {
    return {
      ok: false,
      message:
        '주석 표의 첫 줄에서 열의 이름(시작, 끝, 본문, 색, 메모, 작성자, 시각)을 찾지 못했습니다. 귀접기에서 내려받은 파일인지 확인해 주세요.',
    };
  }
  let skipped = 0;
  const annotations = rows.flatMap((row, i): Annotation[] => {
    const cell = (c: (typeof COLUMNS)[number]) => row[at[c]] ?? '';
    const quote = cell('본문').replace(/\r\n?/g, '\n');
    const first = Number.parseInt(cell('시작'), 10);
    const last = Number.parseInt(cell('끝'), 10);
    const placed = Number.isInteger(first) && Number.isInteger(last) && last >= first && first >= 1;
    if (!placed && quote.trim() === '') {
      skipped++;
      return [];
    }
    return [
      {
        id: `a${i + 1}`,
        start: placed ? first - 1 : -1,
        end: placed ? last : -1,
        quote,
        color: colorName(cell('색')),
        memo: cell('메모').trim(),
        author: cell('작성자').trim(),
        time: cell('시각').trim(),
      },
    ];
  });
  return annotations.length === 0
    ? { ok: false, message: '표에 주석이 한 건도 없습니다.' }
    : { ok: true, annotations, skipped };
}

type Json = null | boolean | number | string | readonly Json[] | { readonly [key: string]: Json };

const get = (value: Json | undefined, key: string): Json | undefined =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as { readonly [key: string]: Json })[key]
    : undefined;
const list = (value: Json | undefined): readonly Json[] =>
  value === undefined || value === null ? [] : Array.isArray(value) ? value : [value as Json];
const str = (value: Json | undefined): string => (typeof value === 'string' ? value : '');

function readJson(value: string): AnnotationFile {
  let json: Json;
  try {
    json = JSON.parse(value) as Json;
  } catch {
    return {
      ok: false,
      message: 'JSON 파일의 문법이 맞지 않습니다. 귀접기에서 다시 내보내 주세요.',
    };
  }
  const items = collect(json);
  let skipped = 0;
  const annotations = items.flatMap((item, i): Annotation[] => {
    const selectors = list(get(item, 'target')).flatMap((t) => list(get(t, 'selector')));
    const position = selectors.find((s) => str(get(s, 'type')) === 'TextPositionSelector');
    const text = selectors.find((s) => str(get(s, 'type')) === 'TextQuoteSelector');
    const start = get(position, 'start');
    const end = get(position, 'end');
    const placed = typeof start === 'number' && typeof end === 'number' && end > start;
    const quote = str(get(text, 'exact')).replace(/\r\n?/g, '\n');
    if (!placed && quote.trim() === '') {
      skipped++;
      return [];
    }
    const bodies = list(get(item, 'body'));
    const body = (...purposes: string[]) =>
      bodies.find((b) => purposes.includes(str(get(b, 'purpose'))));
    const creator = list(get(item, 'creator'))[0];
    const prefix = str(get(text, 'prefix'));
    const suffix = str(get(text, 'suffix'));
    return [
      {
        id: `a${i + 1}`,
        start: placed ? start : -1,
        end: placed ? end : -1,
        quote,
        ...(prefix ? { prefix } : {}),
        ...(suffix ? { suffix } : {}),
        color: colorName(str(get(body('tagging', 'classifying', 'highlighting'), 'value'))),
        memo: str(get(body('commenting', 'describing'), 'value')).trim(),
        author: str(get(creator, 'name')) || str(creator),
        time: str(get(item, 'created')),
      },
    ];
  });
  return annotations.length === 0
    ? { ok: false, message: 'JSON 파일에서 W3C 웹 주석을 찾지 못했습니다.' }
    : { ok: true, annotations, skipped };
}

/** 주석 하나, 배열, AnnotationPage, AnnotationCollection을 모두 받는다. */
function collect(json: Json): readonly Json[] {
  if (Array.isArray(json)) return json.flatMap(collect);
  const items = get(json, 'items');
  if (items !== undefined) return list(items);
  const first = get(json, 'first');
  if (first !== undefined) return collect(first);
  return get(json, 'target') === undefined ? [] : [json];
}
