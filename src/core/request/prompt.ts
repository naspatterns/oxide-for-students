/**
 * 요청문: 다섯 부분을 이어 붙인 글. 이 앱은 AI를 부르지 않는다. 학생이 복사해 채팅창에 붙여 넣는다.
 * 같은 문서, 표, 규칙서, 결정이면 언제나 같은 글이 나온다.
 */
import { paragraphsOf } from '../proposals/paragraphs.ts';
import { choiceFor, type Round } from '../proposals/proposal.ts';
import { inSection } from '../proposals/take.ts';
import { recordsOf } from '../records/records.ts';
import { readMarkdown } from '../rulebook/rulebook.ts';
import type { Section } from '../sections/sections.ts';
import { choiceLabel, choicesOf, isBarePointer, type SchemaTable } from '../schema-table/table.ts';
import { isUnitElement } from '../tei/elements.ts';
import type { XmlDocument } from '../xml/tree.ts';

export const WAYS = [
  { id: '제로샷', label: '없음(제로샷)' },
  { id: '원샷', label: '한 건(원샷)' },
  { id: '퓨샷', label: '범주마다 여러 건(퓨샷)' },
] as const;
export type Way = (typeof WAYS)[number]['id'];
export const SPANS = ['낱말', '구', '문장'] as const;

export interface Example {
  /** 넣고 뺄 때 부르는 이름. */
  readonly id: string;
  readonly look: '확정한 예' | '어려웠던 예' | '표시하지 않는 예';
  readonly text: string;
}
export interface PromptOptions {
  readonly section: Section;
  readonly way: Way;
  /** 이 구획의 내 표시는 숨기고 만든다(맞혀 보기). */
  readonly hideMine: boolean;
  /** 범주의 이름 → 구간의 단위. 없으면 짐작한다. */
  readonly spans: Readonly<Record<string, string>>;
  /** 학생이 뺀 예시. */
  readonly without: ReadonlySet<string>;
  readonly rulebook: string;
  readonly rounds: readonly Round[];
}
export interface Prompt {
  readonly parts: readonly { readonly title: string; readonly text: string }[];
  /** 뽑힌 예시(뺀 것까지). */
  readonly examples: readonly Example[];
  /** 예시로 쓸 수 있는 확정 표시의 수. */
  readonly usable: number;
  readonly text: string;
}

const TASK =
  '당신은 인문학 연구자의 조수이다. 아래의 [규칙]과 [예시]를 읽고, [본문]에서 규칙에 해당하는 구절을 찾아 제안하라. 규칙에 적히지 않은 범주를 만들지 말고, 확실하지 않은 것은 확신의 정도를 "낮음"으로 적어라.';
const FORM = [
  '한 줄에 한 건씩, 다음의 순서로만 적어라. 다른 설명은 덧붙이지 마라.',
  '문단 번호 | 구절 | 범주 | 확신(높음, 보통, 낮음) | 이유(한 문장)',
  '구절은 본문의 글자를 한 글자도 바꾸지 말고 그대로 옮겨라. 같은 구절이 여러 번 나오면 나올 때마다 따로 적어라.',
].join('\n');

const WORDS = new Set(['persName', 'placeName', 'orgName', 'date', 'term', 'rs', 'name']);
/** 범주마다 구간의 단위. 요소로 짐작하고 학생이 고친다. */
export const spanOf = (element: string): string =>
  WORDS.has(element) ? '낱말' : ['title', 'quote'].includes(element) ? '구' : '문장';

/** 제안을 받을 수 있는 범주의 이름과 요소. */
export const askable = (table: SchemaTable) =>
  choicesOf(table)
    .filter((c) => !isBarePointer(c.row) && c.row.kind === 'values')
    .map((c) => ({ name: choiceLabel(c), row: c.row, whole: isUnitElement(c.row.element) }));

const flat = (s: string) => s.replace(/\s+/g, ' ').trim();
const unquoted = (s: string) => flat(s).replace(/^[“"']+|[”"']+$/g, '');
const DECISIONS = /결정의\s*기록/;

/** 규칙서의 본문. "결정의 기록"은 [예시]로 가고, 채우지 않은 칸과 제목은 뺀다. */
function rulesText(source: string, leaks: (line: string) => boolean): string {
  const lines = source
    .replaceAll('\r\n', '\n')
    .split('\n')
    .filter((l) => !/^\s*[-*]\s+[^:：]+[:：]\s*$/.test(l) && !leaks(l));
  const level = (l: string | undefined) => /^(#{1,6})\s/.exec(l ?? '')?.[1]?.length ?? 0;
  const kept: string[] = [];
  let skipping = 0;
  for (const l of lines) {
    const n = level(l);
    if (n > 0 && skipping > 0 && n <= skipping) skipping = 0;
    if (n > 0 && DECISIONS.test(l)) skipping = n;
    if (skipping === 0) kept.push(l);
  }
  // 아래에 아무 글도 없는 제목을 뺀다. 안쪽 것을 빼면 바깥 것도 빌 수 있어 뒤에서부터 본다.
  const out: string[] = [];
  for (const l of kept.reverse()) {
    const n = level(l);
    const next = out.findLast((x) => x.trim() !== '');
    if (n > 0 && (next === undefined || (level(next) > 0 && level(next) <= n))) continue;
    out.push(l);
  }
  return out
    .reverse()
    .join('\n')
    .replace(/\n\s*\n/g, '\n')
    .trim();
}

/** "결정의 기록" 표의 줄들. */
function decisionsIn(source: string): { quote: string; decision: string; reason: string }[] {
  let inside = false;
  return readMarkdown(source).flatMap((b) => {
    if (b.kind === 'heading') inside = DECISIONS.test(b.text);
    if (!inside || b.kind !== 'table') return [];
    const [head = [], ...rows] = b.rows;
    const at = (...names: string[]) => head.findIndex((h) => names.some((n) => h.includes(n)));
    const [q, d, r] = [at('구절'), at('결정'), at('이유')];
    return rows.flatMap((row) => {
      const quote = unquoted(row[q] ?? '');
      const decision = flat(row[d] ?? '');
      return quote && decision ? [{ quote, decision, reason: flat(row[r] ?? '') }] : [];
    });
  });
}

/** n건을 처음부터 끝까지 고르게 뽑는다. */
const spread = <T>(list: readonly T[], n: number): T[] =>
  list.length <= n
    ? [...list]
    : Array.from(
        { length: n },
        (_, i) => list[Math.round((i * (list.length - 1)) / (n - 1))],
      ).filter((x): x is T => x !== undefined);

const PER_CATEGORY = 3;
const EXTRA = 2;

export function makePrompt(doc: XmlDocument, table: SchemaTable, o: PromptOptions): Prompt {
  const categories = askable(table);
  const names = new Set(categories.map((c) => c.name));
  const records = recordsOf(doc, table);
  const here = new Set(inSection(records, o.section.name, doc));
  const bodyHere = o.section.lines.map((u) => flat(u.text)).join('\n');
  const answers = new Set([...here].filter((r) => r.quote).map((r) => flat(r.quote)));
  /** 맞혀 보기에서 정답이 새는 줄: 이 구획에 표시한 구절을 따옴표나 예로 든 것. */
  const leaks = (line: string) =>
    o.hideMine &&
    [...line.matchAll(/[“"]([^“”"]+)[”"]|^\s*[-*]\s*예\s*[:：]\s*(.+)$/g)].some((m) =>
      answers.has(unquoted(m[1] ?? m[2] ?? '')),
    );

  const confirmed = records.filter(
    (r) =>
      r.quote !== '' &&
      r.mark.cert !== 'low' &&
      names.has(r.category) &&
      !(o.hideMine && (here.has(r) || bodyHere.includes(flat(r.quote)))),
  );
  const pool = (name: string) => {
    const seen = new Set<string>();
    const mine = confirmed.filter((r) => {
      const known = r.category !== name || seen.has(flat(r.quote));
      if (!known) seen.add(flat(r.quote));
      return !known;
    });
    const others = mine.filter((r) => !here.has(r));
    // 묻는 구획의 답을 미리 알려 주지 않도록 다른 구획의 것을 먼저 쓴다.
    const picked = spread(others, PER_CATEGORY);
    return [
      ...picked,
      ...spread(
        mine.filter((r) => here.has(r)),
        PER_CATEGORY - picked.length || 1,
      ),
    ]
      .slice(0, PER_CATEGORY)
      .map((r): Example => ({
        id: `확정/${name}/${flat(r.quote)}`,
        look: '확정한 예',
        text: `${flat(r.quote)} | ${name}`,
      }));
  };
  const sure = categories.flatMap((c) => pool(c.name));

  const hidden = (quote: string) => o.hideMine && bodyHere.includes(flat(quote));
  const hard: Example[] = [];
  const no: Example[] = [];
  const add = (look: Example['look'], quote: string, middle: string, reason: string) => {
    const words = flat(quote);
    const list = look === '어려웠던 예' ? hard : no;
    if (hidden(words) || list.some((e) => e.text.startsWith(`${words} | `))) return;
    list.push({
      id: `${look}/${words}`,
      look,
      text: [words, middle, flat(reason)].filter(Boolean).join(' | '),
    });
  };
  for (const d of decisionsIn(o.rulebook)) {
    if (/않|제외|아님/.test(d.decision))
      add('표시하지 않는 예', d.quote, '표시하지 않음', d.reason);
    else add('어려웠던 예', d.quote, d.decision, d.reason);
  }
  for (const round of o.rounds) {
    for (const p of round.proposals) {
      if (!p.decision || p.kind !== '빠뜨림') continue;
      if (p.decision.result === '받아들이지 않음') {
        const marked = records.some(
          (r) => r.lineId === p.source && r.quote === p.quote && r.category === p.category,
        );
        if (!marked)
          add('표시하지 않는 예', p.quote, `${p.category}(으)로 표시하지 않음`, p.decision.reason);
      } else if (p.wasHeld && p.decision.result !== '보류') {
        const at = p.decision.at?.quote ?? p.quote;
        const to = /범주: ([^/]+)/.exec(p.decision.changed)?.[1]?.trim() ?? p.category;
        if (choiceFor(table, to)) add('어려웠던 예', at, to, p.decision.reason);
      }
    }
  }
  const examples =
    o.way === '제로샷'
      ? []
      : o.way === '원샷'
        ? sure.slice(0, 1)
        : [...sure, ...hard.slice(-EXTRA), ...no.slice(-EXTRA)];
  const kept = examples.filter((e) => !o.without.has(e.id));

  const rules = [
    '범주와 정의:',
    ...categories.map(({ name, row, whole }) =>
      [
        `- ${name}`,
        name === row.name.trim() ? '' : ` (${row.name.trim()})`,
        `: ${flat(row.definition) || '정의를 적지 않음.'}`,
        row.subtypes.length > 0 ? ` 세부 분류: ${row.subtypes.join(', ')}.` : '',
        row.example && !(o.hideMine && bodyHere.includes(unquoted(row.example)))
          ? ` 예: ${flat(row.example)}.`
          : '',
        whole
          ? ' 구간의 단위: 발언 전체(구절에는 그 발언의 첫 어절들을 옮긴다).'
          : ` 구간의 단위: ${o.spans[name] || spanOf(row.element)}.`,
      ].join(''),
    ),
  ];
  const book = rulesText(o.rulebook, leaks);
  if (book) rules.push('', '규칙서:', book);

  const known = new Map(paragraphsOf(doc, o.section).map((p) => [p.line.el.key, p]));
  const body = o.section.lines.flatMap((u) => {
    const p = known.get(u.el.key);
    if (p) return [`[${p.number}] ${p.speaker ? `(${p.speaker}) ` : ''}${flat(p.line.text)}`];
    return u.el.name === 'head' ? [`(제목) ${flat(u.text)}`] : [];
  });
  const parts = [
    { title: '과제', text: TASK },
    { title: '규칙', text: rules.join('\n') },
    {
      title: '예시',
      text: kept.length > 0 ? kept.map((e) => e.text).join('\n') : '없음. [규칙]만 보고 판단하라.',
    },
    { title: '본문', text: body.join('\n') },
    { title: '답의 형식', text: FORM },
  ];
  return {
    parts,
    examples,
    usable: confirmed.length,
    text: parts.map((p) => `[${p.title}]\n${p.text}`).join('\n\n') + '\n',
  };
}
