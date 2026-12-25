/** 10주차: 구획, 찾기, 집계, 의견 다는 검토. */
import { afterAll, describe, expect, it } from 'vitest';
import { apply, reopen, decide, whereIs } from '../src/core/proposals/apply.ts';
import { fingerprint, updateProposal } from '../src/core/proposals/proposal.ts';
import { dropUnusedProposers } from '../src/core/proposals/provenance.ts';
import { readRecord, recordCsv } from '../src/core/proposals/record.ts';
import { progressLine, recordsOf, tally } from '../src/core/records/records.ts';
import { readBundle, writeBundle, type Bundle } from '../src/core/review/bundle.ts';
import {
  makeOpenRequest,
  makeOpenResponse,
  openForOpinion,
  roundFromResponse,
  type Opinion,
} from '../src/core/review/open.ts';
import { rulesFor } from '../src/core/rulebook/rulebook.ts';
import { readTable } from '../src/core/schema-table/csv.ts';
import { markSpan, marksOf } from '../src/core/schema-table/marks.ts';
import type { SchemaTable } from '../src/core/schema-table/table.ts';
import { find, isMarked, likelyCategory } from '../src/core/search/search.ts';
import {
  addSection,
  lettersIn,
  removeSection,
  renameSection,
  sectionsOf,
  sectionsOrWhole,
} from '../src/core/sections/sections.ts';
import { dissolve } from '../src/core/structure/structure.ts';
import { unitsOf } from '../src/core/tei/units.ts';
import { serialize } from '../src/core/xml/serialize.ts';
import type { XmlDocument } from '../src/core/xml/tree.ts';
import { changedLines, dialogue, parse, sample, XmllintQueue } from './helpers/index.ts';

const queue = new XmllintQueue();
afterAll(() => expect(queue.run()).toEqual([]), 60_000);

const xml = (doc: XmlDocument) => serialize(doc).text;
const bodyOf = (doc: XmlDocument) => unitsOf(doc).map((u) => u.text);
const read = readTable(sample('스키마표_맹자순자.csv'));
if (!read.ok) throw new Error(read.message);
const table: SchemaTable = read.table;
const text = () => parse(sample('연습_맹자순자.xml'));

/** n번 문단의 nth번째 words에 표시한다. */
function mark(doc: XmlDocument, n: number, words: string, element: string, more = {}, nth = 0) {
  const u = unitsOf(doc)[n - 1];
  let start = -1;
  for (let i = 0; i <= nth; i++) start = u?.text.indexOf(words, start + 1) ?? -1;
  if (!u || start < 0) throw new Error(words);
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
  const r = addSection(doc, name, units[from - 1]?.el.key ?? -1, units[to - 1]?.el.key ?? -1);
  if (!r.ok) throw new Error(r.message);
  return r.doc;
}

describe('구획', () => {
  it('standOff에 한 줄로 적고, 본문의 줄은 건드리지 않는다', () => {
    const before = text();
    const one = section(before, '1구획', 1, 1);
    const two = section(one, '2구획', 3, 2);
    expect(xml(two)).toContain('    <span from="#p2" to="#p3">2구획</span>');
    expect(changedLines(xml(one), xml(two))).toEqual({ added: 1, removed: 0 });
    expect(bodyOf(two)).toEqual(bodyOf(before));
    expect(sectionsOf(two).map((s) => [s.name, s.lines.length])).toEqual([
      ['1구획', 1],
      ['2구획', 2],
    ]);
    queue.add('구획', [xml(one), xml(two)]);
    // 모두 없애면 처음의 파일과 같다
    const none = sectionsOf(two).reduce((d, s) => removeSection(d, s.key), two);
    expect(xml(none)).toBe(xml(before));
  });

  it('겹치거나 같은 이름이면 까닭을 말하고 바꾸지 않는다', () => {
    const doc = section(text(), '1구획', 1, 2);
    const keys = unitsOf(doc).map((u) => u.el.key);
    const overlap = addSection(doc, '2구획', keys[1] ?? -1, keys[2] ?? -1);
    expect(overlap).toMatchObject({ ok: false, message: expect.stringContaining('겹치는') });
    expect(addSection(doc, '1구획', keys[2] ?? -1, keys[2] ?? -1).ok).toBe(false);
    const renamed = renameSection(doc, sectionsOf(doc)[0]?.key ?? -1, '첫 구획');
    expect(renamed.ok && sectionsOf(renamed.doc)[0]?.name).toBe('첫 구획');
  });

  it('발언을 묶거나 풀어도 구획은 제자리를 지킨다', () => {
    const doc = dialogue();
    const sps = unitsOf(doc).filter((u) => u.el.name === 'p');
    const made = addSection(doc, '1구획', sps[0]?.el.key ?? -1, sps[2]?.el.key ?? -1);
    if (!made.ok) throw new Error(made.message);
    const [s] = sectionsOf(made.doc);
    // 발언 셋: 화자 이름의 줄까지 든다
    expect(s?.lines.map((u) => u.el.name)).toEqual([
      'speaker',
      'p',
      'speaker',
      'p',
      'speaker',
      'p',
    ]);
    expect(lettersIn(s!)).toBeGreaterThan(30);
    const loose = dissolve(made.doc, findSpeech(made.doc, 'sp3'));
    expect(sectionsOf(loose)[0]?.lines.at(-1)?.text).toContain('어제 본 것을');
    queue.add('풀어 놓은 발언과 구획', [xml(made.doc), xml(loose)]);
  });
});
function findSpeech(doc: XmlDocument, id: string): number {
  const stack = [doc.root];
  for (let el = stack.pop(); el; el = stack.pop()) {
    if (el.attrs.some((a) => a.name === 'xml:id' && a.value === id)) return el.key;
    for (const c of el.children) if (c.kind === 'element') stack.push(c);
  }
  return -1;
}

describe('찾기와 집계', () => {
  const marked = () => {
    let doc = section(section(text(), '1구획', 1, 2), '2구획', 3, 3);
    doc = mark(doc, 1, '맹자', 'persName');
    doc = mark(doc, 2, '순자', 'persName', { cert: 'low' });
    return mark(doc, 3, '맹자가 말한 것은 싹이고', 'seg');
  };
  it('표시된 것과 아닌 것을 범주로 가린다', () => {
    const doc = marked();
    const records = recordsOf(doc, table);
    const r = find(doc, '맹자', records, sectionsOf(doc));
    if (!r.ok) throw new Error(r.message);
    expect(r.hits).toHaveLength(2);
    expect(likelyCategory(r.hits)).toBe('인물');
    // 셋째 문단의 맹자는 주장 안에 있지만 인물로는 표시되지 않았다
    expect(r.hits.map((h) => isMarked(h, '인물'))).toEqual([true, false]);
    expect(r.hits.map((h) => isMarked(h, ''))).toEqual([true, true]);
    expect(r.hits[1]).toMatchObject({ section: '2구획', paragraph: '3', words: '맹자' });
  });
  it('기호는 글자로 찾고, 정규 표현식은 켰을 때만 쓴다', () => {
    const doc = text();
    const count = (q: string, regex = false) => {
      const r = find(doc, q, [], [], regex);
      return r.ok ? r.hits.length : r.message;
    };
    expect(count('.')).toBe(8);
    expect(count('맹자|순자', true)).toBe(5);
    expect(count('맹자|순자')).toBe(0);
    expect(count('(', true)).toContain('정규 표현식');
    expect(count('x*', true)).toBe(0);
    expect(count('  ')).toBe(0);
  });
  it('칸의 합은 언제나 표시의 수이고, 확신 낮음을 뺄 수 있다', () => {
    const doc = marked();
    const records = recordsOf(doc, table);
    const t = tally(records, table, sectionsOf(doc));
    expect(t.categories).toEqual(['인물', '서명', '인용', '주장']);
    expect(t.rows).toEqual([
      { section: '1구획', counts: [2, 0, 0, 0], total: 2 },
      { section: '2구획', counts: [0, 0, 0, 1], total: 1 },
    ]);
    expect(t.total).toBe(marksOf(doc).length);
    expect(tally(records, table, sectionsOf(doc), true).total).toBe(2);
    // 구획 밖의 표시도 빠지지 않는다
    const only = removeSection(doc, sectionsOf(doc)[1]?.key ?? -1);
    const outside = tally(recordsOf(only, table), table, sectionsOf(only));
    expect(outside.rows.map((r) => [r.section, r.total])).toEqual([
      ['1구획', 2],
      ['구획 밖', 1],
    ]);
  });
  it('진척표의 한 줄은 교안의 여섯 칸이다', () => {
    const records = recordsOf(marked(), table);
    expect(progressLine({ name: '1구획', range: '1–2' }, records, table, '2027-05-03')).toBe(
      '| 1구획 | 1–2 | 2027-05-03 |  | 인물 2 | 순자(확신 낮음) |',
    );
  });
  it('발언의 표시는 화자와 단위의 번호표를 지닌다', () => {
    const doc = parse(
      sample('연습_대화.xml').replace(
        '<sp xml:id="sp2" n="2" who="#제자">',
        '<sp xml:id="sp2" n="2" ana="#답변" who="#제자" corresp="#sp1">',
      ),
    );
    const r = readTable(sample('스키마표_견본.csv'));
    if (!r.ok) throw new Error(r.message);
    expect(
      recordsOf(doc, r.table).map((x) => [x.number, x.category, x.speaker, x.paragraph]),
    ).toEqual([
      ['sp2', '답변', '제자', '2'],
      ['sp2/2', '겨냥', '제자', '2'],
    ]);
  });
});

describe('의견 다는 검토', () => {
  const mine = () => {
    let doc = section(text(), '1구획', 1, 2);
    doc = mark(doc, 1, '맹자', 'persName', { memo: '확인' });
    doc = mark(doc, 2, '『순자』', 'title');
    return mark(doc, 2, '사람의 본성은 악하고, 선한 것은 꾸밈이다', 'seg');
  };
  const request = (doc: XmlDocument): Bundle => {
    const [first] = sectionsOf(doc);
    const made =
      first &&
      makeOpenRequest(doc, {
        section: first,
        schemaTable: sample('스키마표_맹자순자.csv'),
        guide: { name: '규칙서_1판.md', text: sample('규칙서_맹자순자.md') },
        from: '가람',
        id: 'b1',
        now: '2027-05-03T01:00:00.000Z',
      });
    if (!made) throw new Error('꾸러미 없음');
    return made;
  };
  const reread = (b: Bundle): Bundle => {
    const r = readBundle(writeBundle(b));
    if (!r.ok) throw new Error(r.message);
    return r.bundle;
  };
  const opinions = (doc: XmlDocument): Opinion[] => {
    const [, two] = unitsOf(doc);
    const at = (words: string) => {
      const start = two?.text.indexOf(words) ?? -1;
      return { source: 'p2', start, end: start + words.length, quote: words };
    };
    const quote = '사람의 본성은 악하고, 선한 것은 꾸밈이다';
    return [
      { kind: '빠뜨림', ...at('순자'), element: 'persName', basis: '특정한 사람의 이름' },
      {
        kind: '범주',
        ...at(quote),
        element: 'quote',
        basis: '따옴표 안의 말',
        about: { element: 'seg', start: at(quote).start, end: at(quote).end },
      },
      {
        kind: '범위',
        ...at('『순자』의 「성악」 편'),
        element: 'title',
        basis: '편의 이름까지 하나로',
        about: { element: 'title', start: at('『순자』').start, end: at('『순자』').end },
      },
    ];
  };
  const respond = (doc: XmlDocument) =>
    reread(
      makeOpenResponse(
        reread(request(doc)),
        opinions(doc),
        { agreed: 2, total: 3, unclear: '어떤 이' },
        '나래',
        new Date(2027, 4, 4, 1).toISOString(),
      ),
    );

  it('구획의 표시까지 담겨 짝에게 그대로 보인다', () => {
    const doc = mine();
    const bundle = reread(request(doc));
    expect(bundle).toMatchObject({ version: 2, mode: 'open', document: { section: '1구획' } });
    expect(bundle.units.map((u) => u.id)).toEqual(['p1', 'p2']);
    const opened = openForOpinion(bundle);
    expect(opened?.marks).toBe(3);
    const quotes = (d: XmlDocument) => recordsOf(d, table).map((r) => [r.number, r.category]);
    expect(quotes(opened!.doc)).toEqual(quotes(doc));
    queue.add('의견 꾸러미의 문서', [bundle.tei ?? '', xml(opened!.doc)]);
  });

  it('의견은 자리와 근거를 지닌 카드가 되고, 받아들이면 표시가 바뀐다', () => {
    let doc = mine();
    const before = bodyOf(doc);
    const round = roundFromResponse(respond(doc), doc, table);
    if (!round) throw new Error('묶음 없음');
    expect(round).toMatchObject({ by: 'peer', who: '나래', review: { agreed: 2, total: 3 } });
    expect(round.proposals.map((p) => [p.kind, p.quote, p.category, p.about?.category])).toEqual([
      ['빠뜨림', '순자', '인물', undefined],
      ['범주', '사람의 본성은 악하고, 선한 것은 꾸밈이다', '인용', '주장'],
      ['범위', '『순자』의 「성악」 편', '서명', '서명'],
    ]);
    for (const p of round.proposals) {
      const r = apply(doc, table, p, 'peer', round.who);
      if (!r.ok) throw new Error(r.reason);
      doc = r.doc;
      queue.add(`의견 ${p.kind}`, [xml(doc)]);
    }
    expect(recordsOf(doc, table).map((r) => [r.paragraph, r.quote, r.category, r.ai])).toEqual([
      ['1', '맹자', '인물', false],
      ['2', '순자', '인물', false],
      ['2', '『순자』의 「성악」 편', '서명', false],
      ['2', '사람의 본성은 악하고, 선한 것은 꾸밈이다', '인용', false],
    ]);
    expect(xml(doc)).toContain('resp="#동료제안"');
    expect(bodyOf(doc)).toEqual(before);
  });

  it('본문이 다른 문서에는 카드를 만들지 않는다', () => {
    const other = parse(sample('연습_맹자순자.xml').replace('그러나 순자는', '하지만 순자는'));
    expect(roundFromResponse(respond(mine()), other, table)).toBeUndefined();
  });

  it('받아들이지 않은 까닭과 결정이 기록에 남고, 다시 읽힌다', () => {
    const doc = mine();
    let round = roundFromResponse(respond(doc), doc, table)!;
    const [first, second] = round.proposals;
    round = updateProposal(round, first!.id, { decision: decide('받아들이지 않음', '생각, 다름') });
    const done = apply(doc, table, second!, 'peer', round.who);
    if (!done.ok) throw new Error(done.reason);
    round = updateProposal(round, second!.id, {
      decision: decide('받아들임', '', '', whereIs(done.doc, done.key)),
    });
    const csv = recordCsv([round]);
    expect(csv.split('\r\n')[1]).toBe(
      '1구획,2027-05-04,나래,의견 달기,2,순자,인물,,받아들이지 않음,,특정한 사람의 이름,"생각, 다름",빠뜨림',
    );
    const [again] = readRecord(csv, 'peer', doc) ?? [];
    expect(again?.proposals.map((p) => p.decision?.result)).toEqual([
      '받아들이지 않음',
      '받아들임',
      undefined,
    ]);
    // 다른 문서의 기록이 든 파일에 이어 써도 그것은 그대로다
    const others = csv.replaceAll('1구획', '딴 글');
    expect(recordCsv([round], others)).toBe(others + csv.split('\r\n').slice(1).join('\r\n'));
    expect(recordCsv([round], csv)).toBe(csv);
  });

  it('정한 것을 다시 카드로 돌리면 문서도 처음과 같다', () => {
    const doc = mine();
    const round = roundFromResponse(respond(doc), doc, table)!;
    const [p] = round.proposals;
    const r = apply(doc, table, p!, 'peer', round.who);
    if (!r.ok) throw new Error(r.reason);
    const at = whereIs(r.doc, r.key);
    const back = reopen(r.doc, { ...p!, decision: decide('보류', '', '', at) });
    expect(back?.change).toMatchObject({ wasHeld: true });
    expect(xml(dropUnusedProposers(back!.doc))).toBe(xml(doc));
  });
});

it('지문은 표시, 구획, 구조와 상관없이 본문의 글자로만 정해진다', () => {
  const doc = text();
  const marked = mark(section(doc, '1구획', 1, 2), 1, '맹자', 'persName', { memo: '메모' });
  expect(fingerprint(marked)).toBe(fingerprint(doc));
  expect(fingerprint(dialogue())).toBe(fingerprint(parse(sample('연습_대화.xml'))));
  expect(sectionsOrWhole(doc)[0]?.name).toBe('글 전체');
});

it('규칙서에서 범주를 다룬 대목만 꺼낸다', () => {
  expect(rulesFor(sample('규칙서_맹자순자.md'), '서명')).toBe(
    '### 서명\n\n책의 이름. 편의 이름이 이어져 있으면 편의 이름까지 하나로 표시한다.',
  );
  expect(rulesFor('# 규칙서', '서명')).toBe('');
});
