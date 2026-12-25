/** 제안에 적힌 구절을 줄 안에서 찾는다. 빈칸과 따옴표의 모양만 다르면 같은 글로 본다. */
import type { Range } from './proposal.ts';

const QUOTES: Readonly<Record<string, string>> = {
  '“': '"',
  '”': '"',
  '„': '"',
  '＂': '"',
  '‘': "'",
  '’': "'",
  '＇': "'",
};
/** 견줄 글자들과, 글자마다의 본디 자리. */
function letters(value: string): { text: string; at: number[] } {
  let text = '';
  const at: number[] = [];
  for (let i = 0; i < value.length; i++) {
    const c = value[i] ?? '';
    if (/\s/.test(c)) continue;
    text += QUOTES[c] ?? c;
    at.push(i);
  }
  return { text, at };
}

/** nth번째(0부터)로 나오는 자리. 글자 그대로 있는 곳을 먼저 찾는다. */
export function locate(line: string, quote: string, nth = 0): Range | undefined {
  const wanted = quote.normalize('NFC').trim();
  if (!wanted) return undefined;
  const search = (hay: string, needle: string): number[] => {
    const out: number[] = [];
    for (let i = hay.indexOf(needle); i >= 0; i = hay.indexOf(needle, i + needle.length))
      out.push(i);
    return out;
  };
  const exact = search(line, wanted);
  if (exact.length > 0) {
    const start = exact[nth];
    return start === undefined ? undefined : { start, end: start + wanted.length };
  }
  const hay = letters(line);
  const needle = letters(wanted).text;
  const start = needle ? search(hay.text, needle)[nth] : undefined;
  if (start === undefined) return undefined;
  const a = hay.at[start];
  const b = hay.at[start + needle.length - 1];
  return a === undefined || b === undefined ? undefined : { start: a, end: b + 1 };
}
