/** 채팅 AI의 답에서 형식에 맞는 줄만 읽는다. 인사말, 설명, 표의 구분선, 코드 블록 표시는 거른다. */

export interface AnswerLine {
  /** 문단 번호. 적지 않았으면 빈 글. */
  readonly paragraph: string;
  /** 적힌 그대로의 구절. */
  readonly quote: string;
  readonly category: string;
  /** high / medium / low 또는 빈 글. */
  readonly cert: string;
  readonly reason: string;
}

const CERT_WORDS: readonly (readonly [RegExp, string])[] = [
  [/^(확신(의정도)?:?)?(높음|높다|상|high)$/i, 'high'],
  [/^(확신(의정도)?:?)?(보통|중간|중|medium)$/i, 'medium'],
  [/^(확신(의정도)?:?)?(낮음|낮다|하|low)$/i, 'low'],
];
const bare = (s: string) =>
  s
    .replace(/\*\*|__|`/g, '')
    .replace(/<br\s*\/?>/gi, ' ')
    .trim();
const certOf = (cell: string): string | undefined => {
  const word = bare(cell)
    .replace(/\s/g, '')
    .replace(/^[("“]|[)"”.]$/g, '');
  return CERT_WORDS.find(([test]) => test.test(word))?.[1];
};

/** "2", "[2]", "문단 2", "2번 문단", "3-1", "각주 1" → 번호. 아니면 undefined. */
export function paragraphNumber(cell: string): string | undefined {
  const m =
    /^[^\d\p{L}]*(문단|발언|조목|각주|제)?\s*(\d+(?:[-.]\d+)*)\s*(번째?|문단|발언|조목)?\s*(문단|발언|조목)?[^\d\p{L}]*$/u.exec(
      bare(cell),
    );
  return m ? `${m[1] === '각주' ? '각주 ' : ''}${m[2] ?? ''}` : undefined;
}

function readLine(source: string): AnswerLine | 'skip' | undefined {
  let line = source.replaceAll('｜', '|').replaceAll('￨', '|').trim();
  if (!line.includes('|')) return undefined;
  line = line
    .replace(/^>\s*/, '')
    .replace(/^(?:[-*+•·]\s+)/, '')
    // 줄마다 붙인 차례 번호. 문단 번호는 바로 뒤에 | 가 온다.
    .replace(/^\d+[.)]\s+(?=[^|\s])/, '');
  if (line.startsWith('|')) line = line.replace(/^\|/, '').replace(/\|$/, '');
  const cells = line.split(/(?<!\\)\|/).map((c) => c.replaceAll('\\|', '|').trim());
  if (cells.every((c) => /^:?-{2,}:?$/.test(c) || c === '')) return 'skip';
  if (cells.some((c) => bare(c) === '구절') && cells.some((c) => bare(c) === '범주')) return 'skip';
  const number = paragraphNumber(cells[0] ?? '');
  const from = number === undefined ? 0 : 1;
  // 구절에 | 가 들어 있을 수 있으므로 확신의 칸을 먼저 찾고 거기서부터 거꾸로 읽는다.
  const at = cells.findIndex((c, i) => i >= from + 2 && certOf(c) !== undefined);
  if (at < 0 && (number === undefined || cells.length < 3)) return undefined;
  const category = bare(cells[at < 0 ? from + 1 : at - 1] ?? '');
  const quote = cells.slice(from, at < 0 ? from + 1 : at - 1).join(' | ');
  if (!bare(quote) || !category) return undefined;
  return {
    paragraph: number ?? '',
    quote,
    category,
    cert: at < 0 ? '' : (certOf(cells[at] ?? '') ?? ''),
    reason: bare(cells.slice(at < 0 ? from + 2 : at + 1).join(' | ')),
  };
}

export function readAnswer(source: string): {
  readonly lines: readonly AnswerLine[];
  /** |로 나누어 적혀 있으나 읽지 못한 줄. */
  readonly unread: readonly string[];
} {
  const lines: AnswerLine[] = [];
  const unread: string[] = [];
  for (const raw of source.normalize('NFC').split(/\r\n?|\n/)) {
    const line = readLine(raw);
    if (line === undefined) {
      if (/[|｜]/.test(raw)) unread.push(raw.trim());
    } else if (line !== 'skip') lines.push(line);
  }
  return { lines, unread };
}

const WRAPS: readonly (readonly [string, string])[] = [
  ['"', '"'],
  ['“', '”'],
  ["'", "'"],
  ['‘', '’'],
  ['「', '」'],
  ['<', '>'],
];
/** 본문에 그대로 없을 때 차례로 견주어 볼 모양: 강조 표시를 뗀 것, 둘러싼 따옴표를 뗀 것. */
export function quoteForms(quote: string): string[] {
  const plain = bare(quote);
  const forms = [quote, plain];
  for (const [a, b] of WRAPS)
    if (plain.length > 2 && plain.startsWith(a) && plain.endsWith(b))
      forms.push(plain.slice(1, -1));
  return [...new Set(forms)];
}
