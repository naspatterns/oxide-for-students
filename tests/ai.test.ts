/** 11주차: 요청문, 답 읽기, 제안 카드, 견주어 보기, 기록. */
import { afterAll, describe, expect, it } from 'vitest';
import { apply, changedWords, decide, whereIs, type Change } from '../src/core/proposals/apply.ts';
import { paragraphNumber, readAnswer } from '../src/core/proposals/answer.ts';
import {
  countOf,
  isOpen,
  openCount,
  outcomeOf,
  updateProposal,
  type Result,
  type Round,
} from '../src/core/proposals/proposal.ts';
import {
  byHand,
  distinctWay,
  readRecord,
  recordCsv,
  summaryLine,
} from '../src/core/proposals/record.ts';
import { face, takeAnswer } from '../src/core/proposals/take.ts';
import { recordsOf, tally } from '../src/core/records/records.ts';
import { makePrompt, type PromptOptions } from '../src/core/request/prompt.ts';
import { readTable } from '../src/core/schema-table/csv.ts';
import { markSpan } from '../src/core/schema-table/marks.ts';
import type { SchemaTable } from '../src/core/schema-table/table.ts';
import { addSection, sectionsOf, sectionsOrWhole } from '../src/core/sections/sections.ts';
import { unitsOf } from '../src/core/tei/units.ts';
import { serialize } from '../src/core/xml/serialize.ts';
import type { XmlDocument } from '../src/core/xml/tree.ts';
import { changedLines, dialogue, parse, sample, XmllintQueue } from './helpers/index.ts';

const queue = new XmllintQueue();
afterAll(() => expect(queue.run()).toEqual([]), 60_000);

const xml = (doc: XmlDocument) => serialize(doc).text;
const bodyOf = (doc: XmlDocument) => unitsOf(doc).map((u) => u.text);
const tableOf = (name: string): SchemaTable => {
  const read = readTable(sample(name));
  if (!read.ok) throw new Error(read.message);
  return read.table;
};
const table = tableOf('스키마표_맹자순자.csv');
const rulebook = sample('규칙서_맹자순자.md');
const answer = sample('AI답_맹자순자.txt');
const text = () => parse(sample('연습_맹자순자.xml'));
const info = { id: 'r1', service: '견본', way: '퓨샷', date: '2027-05-10' };

const take = (doc: XmlDocument, words = answer, section = sectionsOrWhole(doc)[0]!, more = {}) =>
  takeAnswer(doc, table, section, words, { ...info, ...more });

function mark(doc: XmlDocument, n: number, words: string, element: string, more = {}) {
  const u = unitsOf(doc)[n - 1]!;
  const start = u.text.indexOf(words);
  const r = markSpan(doc, {
    element,
    type: element === 'seg' ? '주장' : undefined,
    unitKey: u.el.key,
    start,
    end: start + words.length,
    ...more,
  });
  if (!r.ok) throw new Error(r.reason);
  return r.doc;
}
function section(doc: XmlDocument, name: string, from: number, to: number): XmlDocument {
  const units = unitsOf(doc);
  const r = addSection(doc, name, units[from - 1]!.el.key, units[to - 1]!.el.key);
  if (!r.ok) throw new Error(r.message);
  return r.doc;
}
interface State {
  readonly doc: XmlDocument;
  readonly round: Round;
}
function settle(s: State, id: string, result: Result, reason = '', change: Change = {}): State {
  const p = s.round.proposals.find((x) => x.id === id)!;
  if (result === '받아들이지 않음')
    return { ...s, round: updateProposal(s.round, id, { decision: decide(result, reason) }) };
  const r = apply(
    s.doc,
    table,
    p,
    s.round.by,
    s.round.who,
    result === '보류' ? { ...change, cert: 'low' } : change,
  );
  if (!r.ok) throw new Error(r.reason);
  const words = result === '고쳐서 받아들임' ? changedWords(p, change, table) : '';
  const decision = decide(result, reason, words, whereIs(r.doc, r.key));
  return { doc: r.doc, round: updateProposal(s.round, id, { decision }) };
}

/** 강의 해설 (7)의 판정을 그대로 밟는다. */
function lesson(): State {
  let s: State = { doc: text(), round: take(text()).round };
  s = settle(s, '1', '받아들임', '특정한 사람의 이름이다.');
  s = settle(s, '2', '받아들이지 않음', '문장이 아니다.');
  s = settle(s, '3', '받아들이지 않음', '특정한 사람이 아니다.');
  s = settle(s, '4', '받아들임');
  const line = unitsOf(s.doc)[1]!;
  const quote = '『순자』의 「성악」 편';
  const start = line.text.indexOf(quote);
  s = settle(s, '6', '고쳐서 받아들임', '편의 이름까지', {
    quote,
    range: { start, end: start + quote.length },
  });
  s = settle(s, '7', '받아들임');
  s = settle(s, '8', '보류', '기준이 없다.');
  for (const id of ['9', '10', '11']) s = settle(s, id, '받아들임');
  return s;
}

describe('강의 해설 (7)의 재현', () => {
  it('열한 건 가운데 한 건은 본문에서 찾지 못한다', () => {
    const { round, unread } = take(text());
    expect(unread).toEqual([]);
    expect(round.proposals).toHaveLength(11);
    expect(openCount(round)).toBe(10);
    const lost = round.proposals.filter((p) => !isOpen(p));
    expect(lost.map((p) => [p.paragraph, p.quote, p.aside])).toEqual([
      ['2', '그는 사람이 나면서부터 이익을 좋아한다고 보았다', '본문에서 찾지 못함'],
    ]);
    expect(round.proposals.map((p) => p.cert).join()).toBe(
      'high,high,low,high,medium,high,high,medium,high,high,high',
    );
  });

  it('받아들임 6, 고쳐서 1, 받아들이지 않음 2, 보류 1, 찾지 못함 1', () => {
    const { doc, round } = lesson();
    const count = (o: string) => countOf(round, o);
    expect(
      ['받아들임', '고쳐서 받아들임', '받아들이지 않음', '보류', '본문에서 찾지 못함'].map(count),
    ).toEqual([6, 1, 2, 1, 1]);
    expect(openCount(round)).toBe(0);
    expect(bodyOf(doc)).toEqual(bodyOf(text()));
    // 가져왔을 뿐 정하지 않은 제안은 파일에 없다
    expect(xml(doc)).not.toContain('나면서부터 이익을 좋아한다고');
    expect(xml(doc)).toContain('<respStmt xml:id="AI제안">');
    expect(xml(doc)).toMatch(/<persName[^>]*cert="low"[^>]*>어떤 이</);

    // "두 선생"을 손으로 더하면 인물 6, 서명 1, 인용 1, 주장 1
    const more = mark(doc, 3, '두 선생', 'persName');
    const records = recordsOf(more, table);
    expect(tally(records, table, []).totals).toEqual([6, 1, 1, 1]);
    expect(records.filter((r) => !r.ai).map((r) => r.quote)).toEqual(['두 선생']);
    expect(byHand(round, records)).toBe(1);
    expect(summaryLine(round, 1)).toBe(
      '| 글 전체 | 2027-05-10 | 견본 | 11 | 6 | 1 | 2 | 1 | 1 | 1 |',
    );
    queue.add('강의 해설 (7)', [xml(doc), xml(more)]);
  });

  it('판정 기록은 언제 꺼내도 같고, 다시 열면 결정이 돌아온다', () => {
    const { doc, round } = lesson();
    const csv = recordCsv([round]);
    expect(recordCsv([round])).toBe(csv);
    const rows = csv.split('\r\n');
    expect(rows).toHaveLength(13);
    expect(rows[6]).toBe(
      '글 전체,2027-05-10,견본,퓨샷,2,『순자』,서명,높음,고쳐서 받아들임,구절: 『순자』의 「성악」 편,겹낫표로 적은 책의 이름이다.,편의 이름까지,빠뜨림',
    );
    const [again] = readRecord(csv, 'ai', doc)!;
    expect(again?.proposals.map(outcomeOf)).toEqual(round.proposals.map(outcomeOf));
    expect(recordCsv([again!])).toBe(csv);
  });
});

it('같은 방식으로 두 번 물은 기록도 겹치지 않고 제자리에서 바뀐다', () => {
  const doc = text();
  const one = take(doc).round;
  const way = distinctWay('퓨샷', one, [one]);
  expect(way).toBe('퓨샷 (2)');
  for (const second of [
    take(doc, answer, undefined, { id: 'r2', way }).round,
    { ...one, id: 'x' },
  ]) {
    const before = recordCsv([one, second]);
    const now = settle({ doc, round: second }, '1', '받아들임').round;
    const after = recordCsv([one, now], before);
    expect(changedLines(before, after)).toEqual({ added: 1, removed: 1 });
    expect(recordCsv([one, now], after)).toBe(after);
  }
});

describe('답 읽기', () => {
  const lines = (s: string) =>
    readAnswer(s).lines.map((l) => [l.paragraph, l.quote, l.category, l.cert, l.reason]);
  it('앞뒤의 군말, 코드 블록, 마크다운 표를 거른다', () => {
    const wrapped = `네, 규칙에 따라 제안해 드리겠습니다!

\`\`\`
| 문단 번호 | 구절 | 범주 | 확신 | 이유 |
|:---|---|---|:---:|---|
| 2 | **맹자** | 인물 | 높음 | 사상가의 이름이다. |
| [3] | "어떤 이" | \`인물\` | 낮음 | 분명하지 않다. |
\`\`\`
- 문단 1 | 우물 | 장소 | 보통 | 곳이다.
1. 3 | 순자 | 인물 | 확신: 높음 | 이름
도움이 되셨기를 바랍니다. 더 필요한 것이 있으면 말씀해 주세요.`;
    expect(lines(wrapped)).toEqual([
      ['2', '**맹자**', '인물', 'high', '사상가의 이름이다.'],
      ['3', '"어떤 이"', '인물', 'low', '분명하지 않다.'],
      ['1', '우물', '장소', 'medium', '곳이다.'],
      ['3', '순자', '인물', 'high', '이름'],
    ]);
    expect(readAnswer(wrapped).unread).toEqual([]);
    const { round } = take(text(), wrapped);
    // 강조와 따옴표를 떼면 본문에 있다
    expect(round.proposals.map((p) => [p.quote, p.aside])).toEqual([
      ['맹자', '본문에서 찾지 못함'],
      ['어떤 이', undefined],
      ['우물', '스키마 표에 없는 범주'],
      ['순자', undefined],
    ]);
    expect(round.proposals[0]?.hint).toBe('같은 글이 문단 1, 3에 있습니다.');
  });
  it('전각 막대, 구절 안의 막대, 확신이 빠진 줄, 읽지 못한 줄', () => {
    expect(lines('1 ｜ 맹자 ｜ 인물 ｜ 높음 ｜ 이름')).toEqual([
      ['1', '맹자', '인물', 'high', '이름'],
    ]);
    expect(lines('1 | 갑 | 을 | 인용 | 보통 | 까닭 | 둘')).toEqual([
      ['1', '갑 | 을', '인용', 'medium', '까닭 | 둘'],
    ]);
    expect(lines('1 | 맹자 | 인물 | 이름이다')).toEqual([['1', '맹자', '인물', '', '이름이다']]);
    expect(readAnswer('맹자 | 이름\n그냥 설명').unread).toEqual(['맹자 | 이름']);
    expect(readAnswer('').lines).toEqual([]);
  });
  it('문단 번호의 여러 모양', () => {
    const forms = ['2', '[2]', '문단 2', '2번 문단', '(2)', '**2**', '3-1', '각주 1', '2.'];
    expect(forms.map(paragraphNumber)).toEqual([
      ...['2', '2', '2', '2', '2', '2', '3-1', '각주 1', '2'],
    ]);
    expect(paragraphNumber('맹자')).toBeUndefined();
  });
  it('같은 구절은 차례로 놓고, 본문보다 많으면 따로 모은다', () => {
    const { round } = take(
      text(),
      ['3 | 말한 것은 | 주장 | 높음 | 가', '3 | 말한 것은 | 주장 | 높음 | 나']
        .concat('3 | 말한 것은 | 주장 | 높음 | 다', '3 | 말한 것은 | 인용 | 높음 | 라')
        .join('\n'),
    );
    const [a, b, c, d] = round.proposals;
    expect(a!.range!.start).toBeLessThan(b!.range!.start);
    expect([c!.aside, c!.range]).toEqual(['되풀이된 제안', undefined]);
    // 범주가 다르면 처음부터 다시 센다
    expect(d!.range).toEqual(a!.range);
  });
  it('따옴표 모양과 빈칸만 다르면 찾고, 글자를 줄이거나 바꾸면 찾지 못한다', () => {
    const { round } = take(
      text(),
      `2 | “사람의 본성은 악하고,  선한 것은 꾸밈이다” | 인용 | 높음 | 가
2 | 사람의 본성은 악하고 선한 것은 꾸밈이다 | 인용 | 높음 | 쉼표를 뺐다
2 | 그는 … 이익을 좋아하며 | 주장 | 높음 | 줄였다`,
    );
    expect(round.proposals.map((p) => p.aside)).toEqual([
      undefined,
      '본문에서 찾지 못함',
      '본문에서 찾지 못함',
    ]);
    expect(round.proposals[0]?.quote).toBe('"사람의 본성은 악하고, 선한 것은 꾸밈이다"');
  });
});

describe('이미 표시한 구획에 가져오기', () => {
  const mine = () => {
    let doc = mark(text(), 1, '맹자', 'persName');
    doc = mark(doc, 2, '『순자』의 「성악」 편', 'title');
    doc = mark(doc, 2, '사람의 본성은 악하고, 선한 것은 꾸밈이다', 'seg');
    return mark(doc, 3, '두 선생', 'persName');
  };
  it('세 무리로 나누고, 조금 다른 것은 일치로 세지 않는다', () => {
    const doc = mine();
    const { round } = take(doc);
    const f = face(doc, table, round);
    expect(f.both.map((m) => m.quote)).toEqual(['맹자']);
    expect(f.near.map((n) => [n.pair.kind, n.mine.quote, n.theirs.quote])).toEqual([
      ['near-range', '『순자』의 「성악」 편', '『순자』'],
      [
        'other-category',
        '사람의 본성은 악하고, 선한 것은 꾸밈이다',
        '사람의 본성은 악하고, 선한 것은 꾸밈이다',
      ],
    ]);
    expect(f.onlyMine.map((m) => m.quote)).toEqual(['두 선생']);
    expect(f.onlyTheirs).toHaveLength(7);
    expect(f.missing).toBe(1);
    const kinds = round.proposals.filter((p) => p.kind !== '빠뜨림').map((p) => [p.id, p.kind]);
    expect(kinds).toEqual([
      ['6', '범위'],
      ['7', '범주'],
    ]);
    expect(round.proposals[0]?.aside).toBe('이미 표시함');
  });
  it('받아들이면 있던 표시가 바뀌고, 다시 물어도 처음의 내 표시와 견준다', () => {
    let s: State = { doc: mine(), round: take(mine()).round };
    s = settle(s, '7', '받아들임');
    s = settle(s, '9', '받아들임');
    const quotes = recordsOf(s.doc, table).filter((r) => r.category === '인용');
    expect(quotes).toHaveLength(1);
    expect(recordsOf(s.doc, table).some((r) => r.category === '주장')).toBe(false);
    // 다시 물으면 받아들인 것은 카드가 되지 않지만, 견주기에서는 나의 것으로 세지 않는다
    const second = take(s.doc, answer, undefined, { id: 'r2' }).round;
    expect(second.proposals.find((p) => p.id === '9')?.aside).toBe('이미 표시함');
    expect(face(s.doc, table, second).onlyTheirs.map((x) => x.proposal.id)).toContain('9');
    queue.add('고쳐진 표시', [xml(s.doc)]);
  });
});

describe('요청문', () => {
  const parted = () => section(section(text(), '1구획', 1, 2), '2구획', 3, 3);
  const make = (doc: XmlDocument, more: Partial<PromptOptions> = {}) =>
    makePrompt(doc, table, {
      section: sectionsOf(doc)[1] ?? sectionsOrWhole(doc)[0]!,
      way: '퓨샷',
      hideMine: false,
      spans: {},
      without: new Set(),
      rulebook,
      rounds: [],
      ...more,
    });
  const part = (p: ReturnType<typeof make>, title: string) =>
    p.parts.find((x) => x.title === title)?.text ?? '';
  const marked = () => {
    let doc = parted();
    doc = mark(doc, 1, '맹자', 'persName');
    doc = mark(doc, 2, '순자', 'persName');
    doc = mark(doc, 1, '아이', 'persName', { cert: 'low' });
    doc = mark(doc, 2, '『순자』의 「성악」 편', 'title');
    return mark(doc, 3, '어떤 이', 'persName');
  };

  it('다섯 부분이 교안의 문안과 차례대로 놓인다', () => {
    const p = make(marked());
    expect(p.parts.map((x) => x.title)).toEqual(['과제', '규칙', '예시', '본문', '답의 형식']);
    expect(p.text).toMatch(/^\[과제\]\n당신은 인문학 연구자의 조수이다\. 아래의 \[규칙\]/);
    expect(part(p, '규칙')).toContain('- 서명: 책의 이름. 편의 이름이 이어져 있으면');
    expect(part(p, '규칙')).toContain('구간의 단위: 문장.');
    expect(part(p, '본문')).toMatch(/^\[3\] 어떤 이는 두 사람의 말이/);
    expect(part(p, '답의 형식')).toContain(
      '문단 번호 | 구절 | 범주 | 확신(높음, 보통, 낮음) | 이유(한 문장)',
    );
    expect(make(marked()).text).toBe(p.text);
  });
  it('예시는 확정한 표시에서 나오고, 확신이 낮은 것은 쓰지 않는다', () => {
    const p = make(marked());
    expect(p.usable).toBe(4);
    expect(part(p, '예시').split('\n')).toEqual([
      '맹자 | 인물',
      '순자 | 인물',
      '어떤 이 | 인물',
      '『순자』의 「성악」 편 | 서명',
    ]);
    expect(part(make(marked(), { way: '원샷' }), '예시')).toBe('맹자 | 인물');
    expect(part(make(marked(), { way: '제로샷' }), '예시')).toBe('없음. [규칙]만 보고 판단하라.');
    const less = make(marked(), { without: new Set(['확정/인물/순자']) });
    expect(part(less, '예시')).not.toContain('순자 | 인물');
    expect(less.examples).toHaveLength(4);
  });
  it('내 표시를 숨기면 이 구획의 답이 어디에도 새지 않는다', () => {
    const told = rulebook.replace(
      '| --- | --- | --- | --- | --- |\n',
      `| --- | --- | --- | --- | --- |
| 문단 3 | “어떤 이” | 인물, 확신 낮음 | 이름이 없다 | 2027-05-01 |
| 문단 1 | “우물” | 표시하지 않음 | 장소가 아니다 | 2027-05-01 |
`,
    );
    const open = make(marked(), { rulebook: told });
    expect(part(open, '예시')).toContain('어떤 이 | 인물, 확신 낮음 | 이름이 없다');
    const p = make(marked(), { rulebook: told, hideMine: true });
    expect(part(p, '예시')).toContain('우물 | 표시하지 않음 | 장소가 아니다');
    const rest = p.parts.filter((x) => x.title !== '본문').map((x) => x.text);
    for (const answerHere of ['어떤 이', '맹자 |'])
      expect(rest.join('\n')).not.toContain(answerHere);
    // 규칙서의 "결정의 기록"은 [규칙]이 아니라 [예시]로 간다
    expect(part(open, '규칙')).not.toContain('결정의 기록');
  });
  it('받아들이지 않은 제안과 보류했다가 정한 제안이 다음 요청문의 예시가 된다', () => {
    const { doc, round } = lesson();
    const held = updateProposal(round, '8', {
      wasHeld: true,
      decision: decide('받아들임', '논자도 인물로 본다'),
    });
    const lines = part(make(doc, { rounds: [held] }), '예시').split('\n');
    expect(lines).toContain('어떤 이 | 인물 | 논자도 인물로 본다');
    expect(lines).toContain('아이 | 인물(으)로 표시하지 않음 | 특정한 사람이 아니다.');
  });
  it('발언의 글에서는 화자의 이름이 괄호로 붙고, 답도 그 번호로 돌아온다', () => {
    const doc = dialogue();
    const all = makePrompt(doc, tableOf('스키마표_견본.csv'), {
      section: sectionsOrWhole(doc)[0]!,
      way: '제로샷',
      hideMine: false,
      spans: {},
      without: new Set(),
      rulebook: '',
      rounds: [],
    });
    const body = part(all, '본문').split('\n');
    expect(body[0]).toMatch(/^\[1\] \(스승\) /);
    expect(body[1]).toMatch(/^\[2\] \(제자\) /);
    expect(part(all, '규칙')).not.toContain('겨냥');
  });
});

it('제안을 가져오거나 버리기만 하면 문서는 한 글자도 바뀌지 않는다', () => {
  const doc = text();
  const before = xml(doc);
  let s: State = { doc, round: take(doc).round };
  s = settle(s, '2', '받아들이지 않음');
  expect(xml(s.doc)).toBe(before);
  // 하나를 받아들이면 그 줄과 헤더만 바뀐다
  const one = settle(s, '1', '받아들임');
  expect(changedLines(before, xml(one.doc)).removed).toBe(1);
  queue.add('받아들인 하나', [xml(one.doc)]);
});
