/** 기준 텍스트: 한 줄에 한 단위. 줄 앞의 번호는 있어도 없어도 된다. */

export interface BaseUnit {
  readonly n: string | undefined;
  readonly role: 'unit' | 'title';
  /** 다듬은 본문(NFC). TEI에 들어가는 글자. */
  readonly text: string;
  /** 이 본문이 기준 텍스트에서 차지하는 자리(코드 포인트, 0부터, 끝은 포함하지 않음). */
  readonly start: number;
  readonly end: number;
}
export interface BaseText {
  readonly text: string;
  /** 코드 포인트로 나눈 글. 주석의 위치는 이것으로 센다. */
  readonly points: readonly string[];
  readonly units: readonly BaseUnit[];
  readonly numbered: boolean;
}
export interface BaseTextOptions {
  /** 줄 앞의 번호를 단위 번호로 쓴다. 정하지 않으면 스스로 알아본다. */
  readonly numbered?: boolean;
  /** 첫 줄은 글의 제목이다. 정하지 않으면 스스로 알아본다. */
  readonly firstLineIsTitle?: boolean;
  /** 출처 기록의 제목. 첫 줄과 같으면 제목으로 본다. */
  readonly knownTitle?: string;
}

const NUMBER = /^\s*(?:\[(\d{1,4})\]|\((\d{1,4})\)|(\d{1,4})[.)])[ \t]*(?=\S)/;
const BRACKETED = /^\s*[〈《<「『].+[〉》>」』]\s*$/;
const stripBrackets = (s: string) => s.replace(/^[\s〈《<「『]+|[\s〉》>」』]+$/g, '');

const points = (s: string) => Array.from(s);

export function parseBaseText(value: string, options: BaseTextOptions = {}): BaseText {
  const all = points(value);
  const lines: { text: string; start: number }[] = [];
  let start = 0;
  for (const line of value.split('\n')) {
    if (line.trim() !== '') lines.push({ text: line, start });
    start += points(line).length + 1;
  }

  const numberOf = (line: string) => {
    const m = NUMBER.exec(line);
    return m ? { n: m[1] ?? m[2] ?? m[3] ?? '', length: m[0].length } : null;
  };
  const numbered = options.numbered ?? looksNumbered(lines.map((l) => numberOf(l.text)?.n));
  const first = lines[0]?.text ?? '';
  const known = options.knownTitle?.trim();
  const hasTitle =
    lines.length > 1 &&
    (options.firstLineIsTitle ??
      (BRACKETED.test(first) || (!!known && stripBrackets(first) === stripBrackets(known))));

  const units: BaseUnit[] = [];
  let count = 0;
  let lastNumber = '';
  let extra = 0;
  for (const [index, line] of lines.entries()) {
    const title = hasTitle && index === 0;
    const number = numbered && !title ? numberOf(line.text) : null;
    let n: string | undefined;
    if (number) {
      n = String(Number(number.n));
      lastNumber = n;
      extra = 0;
    } else if (!title) {
      // 번호가 있는 글에서 번호 없는 줄은 앞 번호에 딸린 단위로 둔다(3-1, 3-2 …).
      n = numbered ? `${lastNumber || '0'}-${++extra}` : String(++count);
    }
    const skipped = number?.length ?? 0;
    const rest = line.text.slice(skipped);
    const lead = rest.length - rest.trimStart().length;
    const body = rest.trim();
    const from = line.start + points(line.text.slice(0, skipped + lead)).length;
    units.push({
      n,
      role: title ? 'title' : 'unit',
      text: body.normalize('NFC'),
      start: from,
      end: from + points(body).length,
    });
  }
  return { text: value, points: all, units, numbered };
}

/** 번호가 절반 넘는 줄에 있고 커지기만 할 때 번호로 본다. */
function looksNumbered(numbers: readonly (string | undefined)[]): boolean {
  const found = numbers.filter((n) => n !== undefined).map(Number);
  if (found.length === 0 || found.length * 2 < numbers.length) return false;
  if (numbers.length > 1 && found.length < 2) return false;
  return found.every((n, i) => i === 0 || n > (found[i - 1] ?? 0));
}

export interface UnitPlace {
  readonly unit: number;
  /** 단위 본문의 UTF-16 순번. */
  readonly offset: number;
}

/** 기준 텍스트의 자리 → 단위 안의 자리. NFD로 적힌 글도 다듬은 뒤의 자리로 바꾼다. */
export function placeInUnit(base: BaseText, unit: number, point: number): number {
  const u = base.units[unit];
  if (!u) return 0;
  const to = Math.min(Math.max(point, u.start), u.end);
  return base.points.slice(u.start, to).join('').normalize('NFC').length;
}

/** 열린 문서에 주석을 가져올 때: 문단들을 줄로 이어 기준 텍스트로 삼는다. */
export function baseFromUnits(
  units: readonly { readonly n: string | undefined; readonly text: string }[],
): BaseText {
  let start = 0;
  const made = units.map((u): BaseUnit => {
    const from = start;
    const length = points(u.text).length;
    start = from + length + 1;
    return { n: u.n, role: 'unit', text: u.text, start: from, end: from + length };
  });
  const value = units.map((u) => u.text).join('\n');
  return { text: value, points: points(value), units: made, numbered: false };
}
