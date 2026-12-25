/** 붙여 넣은 답 → 제안 묶음. 그리고 나의 표시와 견주기. */
import { compareMarks, type Pair } from '../review/compare.ts';
import type { SharedMark } from '../review/annotations.ts';
import { recordsOf, type MarkRecord } from '../records/records.ts';
import { sectionsOf, WHOLE, type Section } from '../sections/sections.ts';
import { unitFor } from '../schema-table/marks.ts';
import { choiceLabel, type SchemaTable } from '../schema-table/table.ts';
import { isUnitElement } from '../tei/elements.ts';
import { unitsOf } from '../tei/units.ts';
import { descendants, type XmlDocument } from '../xml/tree.ts';
import { quoteForms, readAnswer, type AnswerLine } from './answer.ts';
import { locate } from './locate.ts';
import { paragraphsOf, type Paragraph } from './paragraphs.ts';
import { choiceFor, fingerprint, type Proposal, type Range, type Round } from './proposal.ts';

const points = (s: string) => Array.from(s).length;

/** 표시 한 건을 견줄 수 있는 모양으로. 줄은 번호표로 부른다. */
const shared = (r: MarkRecord, text: string): SharedMark => ({
  source: r.lineId,
  ...(r.start === undefined
    ? {}
    : {
        range: {
          start: points(text.slice(0, r.start)),
          end: points(text.slice(0, r.start)) + points(r.quote),
        },
      }),
  quote: r.quote,
  element: r.mark.element,
  kind: r.mark.kind,
  ...(r.mark.type ? { type: r.mark.type } : {}),
  ...(r.mark.subtype ? { subtype: r.mark.subtype } : {}),
});

export const inSection = (
  records: readonly MarkRecord[],
  section: string,
  doc: XmlDocument,
): MarkRecord[] =>
  records.filter(
    (r) => r.section === section || (section === WHOLE && sectionsOf(doc).length === 0),
  );

interface Taken {
  readonly round: Round;
  readonly unread: readonly string[];
}
export interface AnswerInfo {
  readonly id: string;
  readonly service: string;
  readonly way: string;
  readonly date: string;
}

/** 단위 전체의 범주이면 그 단위의 첫 문단을 부른다(records와 같은 이름). */
function unitLine(doc: XmlDocument, all: readonly Paragraph[], at: Paragraph, element: string) {
  const unit = unitFor(doc, at.line.el.key, element);
  if (!unit) return at.id;
  const inside = new Set([...descendants(unit)].map((x) => x.key));
  return all.find((p) => inside.has(p.line.el.key))?.id ?? at.id;
}

function place(
  item: AnswerLine,
  all: readonly Paragraph[],
  nth: (at: Paragraph, words: string) => number,
): { at?: Paragraph; range?: Range; quote: string; again?: boolean; hint?: string } {
  const forms = quoteForms(item.quote);
  const last = forms.at(-1) ?? item.quote;
  const search = (p: Paragraph) => {
    for (const form of forms) {
      const first = locate(p.line.text, form);
      if (!first) continue;
      const words = p.line.text.slice(first.start, first.end);
      const n = nth(p, words);
      const range = n === 0 ? first : locate(p.line.text, form, n);
      return range
        ? { at: p, range, quote: p.line.text.slice(range.start, range.end) }
        : { at: p, quote: words, again: true };
    }
    return undefined;
  };
  const named = item.paragraph ? all.filter((p) => p.number === item.paragraph) : [];
  const elsewhere = all.filter((p) => forms.some((f) => locate(p.line.text, f)));
  // 번호를 적지 않은 답은 그 구절이 한 문단에만 있을 때에만 자리를 안다.
  const [one] = item.paragraph ? named : elsewhere.length === 1 ? elsewhere : [];
  const found = one && search(one);
  if (found) return found;
  const where = elsewhere.map((p) => p.number).slice(0, 3);
  return {
    ...(one ? { at: one } : {}),
    quote: last,
    ...(where.length > 0 ? { hint: `같은 글이 문단 ${where.join(', ')}에 있습니다.` } : {}),
  };
}

export function takeAnswer(
  doc: XmlDocument,
  table: SchemaTable,
  section: Section,
  answer: string,
  info: AnswerInfo,
): Taken {
  const { lines, unread } = readAnswer(answer);
  const all = paragraphsOf(doc, section);
  const textOf = new Map(all.map((p) => [p.id, p.line.text]));
  const records = inSection(recordsOf(doc, table), section.name, doc);
  const seen = new Map<string, number>();

  const drafts = lines.map((item, i): Proposal => {
    const choice = choiceFor(table, item.category);
    const category = choice ? choiceLabel(choice) : item.category;
    const spot = place(item, all, (p, words) => seen.get(`${p.id}/${category}/${words}`) ?? 0);
    if (spot.at && (spot.range || spot.again)) {
      const key = `${spot.at.id}/${category}/${spot.quote}`;
      seen.set(key, (seen.get(key) ?? 0) + 1);
    }
    const aside = spot.again
      ? '되풀이된 제안'
      : !spot.range
        ? '본문에서 찾지 못함'
        : choice
          ? undefined
          : '스키마 표에 없는 범주';
    return {
      id: String(i + 1),
      kind: '빠뜨림',
      paragraph: item.paragraph || (spot.at?.number ?? ''),
      source: spot.at?.id ?? '',
      ...(spot.range ? { range: spot.range } : {}),
      quote: spot.quote,
      category,
      cert: item.cert,
      reason: item.reason,
      ...(aside ? { aside } : {}),
      ...(spot.hint ? { hint: spot.hint } : {}),
    };
  });

  // 이미 붙어 있는 표시와 같은 것은 카드로 만들지 않고, 범위나 범주만 다른 것은 고치자는 제안으로 본다.
  const now = records.map((r) => shared(r, textOf.get(r.lineId) ?? ''));
  const { theirs, at } = asMarks(doc, table, all, drafts);
  const pairs = compareMarks(alike(now, theirs), theirs, table);
  const changes = new Map<string, Partial<Proposal>>();
  for (const pair of pairs.pairs) {
    if (pair.mine === undefined || pair.theirs === undefined) continue;
    const p = drafts[at[pair.theirs] ?? -1];
    const r = records[pair.mine];
    if (!p || !r) continue;
    const about =
      r.start === undefined || r.end === undefined
        ? undefined
        : { start: r.start, end: r.end, element: r.mark.element, category: r.category };
    if (pair.kind === 'same') changes.set(p.id, { aside: '이미 표시함' });
    else if (about && pair.kind === 'near-range') changes.set(p.id, { kind: '범위', about });
    else if (
      about &&
      (pair.kind === 'near-subtype' || pair.kind === 'other-category') &&
      about.start === p.range?.start &&
      about.end === p.range.end
    )
      changes.set(p.id, { kind: '범주', about });
  }
  return {
    unread,
    round: {
      id: info.id,
      document: fingerprint(doc),
      section: section.name,
      by: 'ai',
      who: info.service,
      way: info.way,
      date: info.date,
      proposals: drafts.map((p) => ({ ...p, ...changes.get(p.id) })),
      mine: now.filter((_, i) => !records[i]?.ai),
    },
  };
}

/** 카드가 될 수 있었던 제안을 표시의 모양으로. at[i]는 제안의 차례. */
function asMarks(
  doc: XmlDocument,
  table: SchemaTable,
  all: readonly Paragraph[],
  proposals: readonly Proposal[],
): { theirs: SharedMark[]; at: number[] } {
  const theirs: SharedMark[] = [];
  const at: number[] = [];
  const byId = new Map(all.map((p) => [p.id, p]));
  proposals.forEach((p, i) => {
    const choice = choiceFor(table, p.category);
    const where = byId.get(p.source);
    if (!choice || !p.range || !where || p.aside === '되풀이된 제안') return;
    const unit = isUnitElement(choice.row.element);
    const start = points(where.line.text.slice(0, p.range.start));
    theirs.push({
      source: unit ? unitLine(doc, all, where, choice.row.element) : p.source,
      ...(unit ? {} : { range: { start, end: start + points(p.quote) } }),
      quote: unit ? '' : p.quote,
      element: choice.row.element,
      kind: choice.row.kind,
      ...(choice.type ? { type: choice.type } : {}),
      ...(choice.subtype ? { subtype: choice.subtype } : {}),
    });
    at.push(i);
  });
  return { theirs, at };
}
/** 답에는 세부 분류를 적으라고 하지 않으므로, 적지 않은 답과는 세부 분류를 견주지 않는다. */
const alike = (mine: readonly SharedMark[], theirs: readonly SharedMark[]): SharedMark[] =>
  theirs.some((m) => m.subtype) ? [...mine] : mine.map(({ subtype: _, ...m }) => m);

export interface Faced {
  readonly both: readonly SharedMark[];
  /** 범위나 범주만 다른 것. */
  readonly near: readonly {
    readonly pair: Pair;
    readonly mine: SharedMark;
    readonly theirs: SharedMark;
    readonly proposal: Proposal | undefined;
  }[];
  readonly onlyMine: readonly SharedMark[];
  readonly onlyTheirs: readonly { readonly mark: SharedMark; readonly proposal: Proposal }[];
  readonly missing: number;
}

/** 견주어 보기: 가져올 때의 나의 표시와 AI의 제안을 무리로 나눈다. */
export function face(doc: XmlDocument, table: SchemaTable, round: Round): Faced {
  const all = paragraphsOf(doc, { lines: unitsOf(doc) });
  const { theirs, at } = asMarks(doc, table, all, round.proposals);
  const mine = alike(round.mine, theirs);
  const { pairs } = compareMarks(
    mine,
    theirs,
    table,
    all.map((p) => p.id),
  );
  const proposal = (i: number | undefined) => round.proposals[at[i ?? -1] ?? -1];
  const out = {
    both: [] as SharedMark[],
    near: [] as Faced['near'][number][],
    onlyMine: [] as SharedMark[],
    onlyTheirs: [] as Faced['onlyTheirs'][number][],
  };
  for (const pair of pairs) {
    const a = mine[pair.mine ?? -1];
    const b = theirs[pair.theirs ?? -1];
    const p = proposal(pair.theirs);
    if (a && b && pair.kind === 'same') out.both.push(a);
    else if (a && b) out.near.push({ pair, mine: a, theirs: b, proposal: p });
    else if (a) out.onlyMine.push(a);
    else if (b && p) out.onlyTheirs.push({ mark: b, proposal: p });
  }
  return {
    ...out,
    missing: round.proposals.filter((p) => p.aside === '본문에서 찾지 못함').length,
  };
}
