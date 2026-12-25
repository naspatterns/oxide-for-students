/** 12주차: 전거 표, 연결, 대상별 집계, 데이터 꺼내기. */
import { afterAll, describe, expect, it } from 'vitest';
import { parseCsv } from '../src/core/annotations/csv.ts';
import {
  addEntry,
  changeEntry,
  entriesOf,
  idProblem,
  mergeEntries,
  removeEntry,
  setLinks,
  suggestId,
  type Draft,
  type EntryResult,
} from '../src/core/authority/authority.ts';
import { countTargets, linkAll, namesIn, unlinked } from '../src/core/authority/links.ts';
import {
  authorityCsv,
  authorityRows,
  dataJson,
  marksCsv,
  relationsCsv,
  type Source,
} from '../src/core/export/export.ts';
import { fingerprint } from '../src/core/proposals/proposal.ts';
import { recordsOf, tally } from '../src/core/records/records.ts';
import { readTable } from '../src/core/schema-table/csv.ts';
import { changeSpan } from '../src/core/schema-table/marks.ts';
import type { SchemaTable } from '../src/core/schema-table/table.ts';
import { addSection, sectionsOf } from '../src/core/sections/sections.ts';
import { peopleOf, setSpeaker } from '../src/core/structure/people.ts';
import { removeTag } from '../src/core/tei/tagging.ts';
import { unitsOf } from '../src/core/tei/units.ts';
import { serialize } from '../src/core/xml/serialize.ts';
import type { XmlDocument } from '../src/core/xml/tree.ts';
import { changedLines, dialogue, parse, sample, XmllintQueue } from './helpers/index.ts';
import { mark, marked } from './helpers/marked.ts';

const queue = new XmllintQueue();
afterAll(() => expect(queue.run()).toEqual([]), 60_000);

const xml = (doc: XmlDocument) => serialize(doc).text;
const bodyOf = (doc: XmlDocument) => unitsOf(doc).map((u) => u.text);
const read = readTable(sample('스키마표_맹자순자.csv'));
if (!read.ok) throw new Error(read.message);
const table: SchemaTable = read.table;
const records = (doc: XmlDocument) => recordsOf(doc, table);
const must = (r: EntryResult): XmlDocument => {
  if (!r.ok) throw new Error(r.message);
  return r.doc;
};
const draft = (id: string, name: string, kind = '인물', names: string[] = []): Draft => ({
  id,
  name,
  kind,
  names,
  note: '',
  outside: '',
});
const keyOf = (doc: XmlDocument, quote: string) =>
  records(doc).find((r) => r.quote === quote)!.mark.key;
/** 강의 해설 (9)의 네 항목. */
function entries(doc: XmlDocument): XmlDocument {
  let next = must(addEntry(doc, draft('맹자', '맹자')));
  next = must(addEntry(next, draft('순자', '순자')));
  next = must(addEntry(next, draft('논자_미상', '이름이 밝혀지지 않은 논자', '인물', ['어떤 이'])));
  return must(addEntry(next, draft('순자_책', '순자', '저작', ['『순자』의 「성악」 편'])));
}
const linked = () => {
  const doc = entries(marked());
  const done = linkAll(doc, records(doc)).doc;
  return setLinks(done, keyOf(done, '두 선생'), ['순자', '맹자']);
};
const source = (doc: XmlDocument): Source => ({
  title: '맹자와 순자',
  records: records(doc),
  entries: entriesOf(doc),
  sections: sectionsOf(doc),
});

describe('강의 해설 (9)의 재현', () => {
  it('e2e가 여는 파일은 11주차를 마친 글과 같다', async () => {
    await expect(xml(marked())).toMatchFileSnapshot('./fixtures/맹자순자_11주차.xml');
  });
  it('이름 모아 보기: 맹자 2, 순자 2, 어떤 이 1, 두 선생 1', () => {
    const groups = namesIn(records(marked()), '인물');
    expect(groups.map((g) => [g.name, g.records.length])).toEqual([
      ['맹자', 2],
      ['순자', 2],
      ['어떤 이', 1],
      ['두 선생', 1],
    ]);
  });
  it('한꺼번에 연결하면 묶은 이름만 이어지고, 책과 사람은 섞이지 않는다', () => {
    const doc = entries(marked());
    const r = linkAll(doc, records(doc));
    expect(r.linked).toBe(6);
    expect(unlinked(records(r.doc)).map((x) => x.quote)).toEqual(['두 선생']);
    expect(xml(r.doc)).toContain('<title ref="#순자_책">『순자』의 「성악」 편</title>');
    // 다시 눌러도 바뀌는 것이 없다
    expect(xml(linkAll(r.doc, records(r.doc)).doc)).toBe(xml(r.doc));
  });
  it('두 선생을 두 사람에게 이으면 맹자 3, 순자 3, 논자_미상 1, 순자_책 1', () => {
    const doc = linked();
    expect(xml(doc)).toContain('<persName ref="#맹자 #순자">두 선생</persName>');
    expect(authorityRows(source(doc)).map((r) => [r[0], r[1], r[2], r[3], r[6]])).toEqual([
      ['맹자', '맹자', '인물', '두 선생(함께)', '3'],
      ['순자', '순자', '인물', '두 선생(함께)', '3'],
      ['논자_미상', '이름이 밝혀지지 않은 논자', '인물', '어떤 이', '1'],
      ['순자_책', '순자', '저작', '『순자』의 「성악」 편', '1'],
    ]);
    const counts = countTargets(records(doc), entriesOf(doc), true);
    expect(counts.map((t) => t.count)).toEqual([3, 3, 0, 1]);
    expect(bodyOf(doc)).toEqual(bodyOf(marked()));
    expect(fingerprint(doc)).toBe(fingerprint(marked()));
    queue.add('강의 해설 (9)', [xml(doc)]);
  });
  it('관계표는 단위에 따라 달라진다', () => {
    const rows = (unit: '문단' | '구획', doc = linked()) =>
      parseCsv(relationsCsv(source(doc), unit, false))
        .slice(1)
        .map((r) => r.slice(0, 3).join(' '));
    expect(rows('문단')).toEqual([
      '맹자 순자 1',
      '맹자 논자_미상 1',
      '순자 논자_미상 1',
      '순자 순자_책 1',
    ]);
    expect(rows('구획')).toEqual([
      '맹자 순자 1',
      '맹자 논자_미상 1',
      '맹자 순자_책 1',
      '순자 논자_미상 1',
      '순자 순자_책 1',
      '논자_미상 순자_책 1',
    ]);
    // 두 구획으로 나누면 또 달라진다
    const units = unitsOf(linked());
    const cut = addSection(linked(), '1구획', units[0]!.el.key, units[1]!.el.key);
    expect(cut.ok).toBe(false); // 다른 문서의 번호로는 만들지 않는다
    const doc = linked();
    const [a, b, c] = unitsOf(doc).map((u) => u.el.key);
    const one = addSection(doc, '1구획', a!, b!);
    const two = one.ok ? addSection(one.doc, '2구획', c!, c!) : one;
    if (!two.ok) throw new Error(two.message);
    expect(rows('구획', two.doc)).toContain('맹자 순자 2');
    queue.add('구획과 전거', [xml(two.doc)]);
  });
});

describe('전거 항목', () => {
  it('식별자의 약속: 빈칸, 숫자로 시작, 겹침, 쓸 수 없는 글자', () => {
    const doc = entries(marked());
    expect(idProblem(doc, '두 선생')).toContain('빈칸');
    expect(idProblem(doc, '1번')).toContain('숫자로 시작');
    expect(idProblem(doc, '맹자')).toContain('이미 다른 항목');
    expect(idProblem(doc, 'p1')).toContain('다른 곳에서');
    expect(idProblem(doc, '맹자?')).toContain('글자, 숫자');
    expect(idProblem(doc, '')).toContain('적어 주세요');
    expect(idProblem(doc, '공손추_상')).toBeUndefined();
    expect(suggestId(doc, '순자', '저작')).toBe('순자_책_2');
    expect(suggestId(marked(), '『논어』 학이', '저작')).toBe('논어_학이');
    expect(suggestId(doc, '맹자', '인물')).toBe('맹자_2');
    expect(addEntry(doc, draft('x', '  ')).ok).toBe(false);
    expect(addEntry(doc, draft('x', '이름', '')).ok).toBe(false);
  });
  it('네 종류와 지은 종류가 모두 유효하고, 적은 것이 그대로 읽힌다', () => {
    let doc = marked();
    const all: Draft[] = [
      {
        ...draft('맹자', '맹자', '인물', ['맹가', '맹가']),
        note: '사상가',
        outside: 'VIAF <1> & 2',
      },
      { ...draft('책', '순자', '저작', ['순자의 책']), note: '책', outside: 'Q1' },
      { ...draft('제', '제나라', '장소', ['제']), note: '나라', outside: '3' },
      { ...draft('유가', '유가', '집단'), note: '모임', outside: '4' },
      { ...draft('인', '인', '핵심 개념', ['어짊']), note: '덕', outside: '5' },
    ];
    for (const d of all) doc = must(addEntry(doc, d));
    expect(entriesOf(doc).map(({ key: _, ...e }) => e)).toEqual([
      { ...all[0], names: ['맹가'] },
      all[1],
      all[2],
      all[3],
      { ...all[4], kind: '핵심개념' },
    ]);
    expect(entriesOf(parse(xml(doc))).map((e) => e.id)).toEqual(entriesOf(doc).map((e) => e.id));
    queue.add('다섯 종류', [xml(doc)]);
    // 모두 없애면 처음의 파일과 같다
    expect(xml(all.reduce((d, e) => removeEntry(d, e.id), doc))).toBe(xml(marked()));
  });
  it('식별자를 바꾸면 연결도 함께 바뀌고, 합치면 하나로 모인다', () => {
    const doc = linked();
    const [first] = entriesOf(doc);
    const renamed = must(changeEntry(doc, '맹자', { ...first!, id: '맹가' }));
    expect(xml(renamed)).not.toContain('#맹자');
    expect(xml(renamed)).toContain('ref="#맹가 #순자"');
    expect(countTargets(records(renamed), entriesOf(renamed))[0]).toMatchObject({
      id: '맹가',
      count: 3,
    });
    const merged = must(mergeEntries(doc, '논자_미상', '맹자'));
    expect(entriesOf(merged)[0]).toMatchObject({
      id: '맹자',
      names: ['이름이 밝혀지지 않은 논자', '어떤 이'],
    });
    expect(countTargets(records(merged), entriesOf(merged))[0]?.count).toBe(4);
    // 두 대상을 함께 가리키던 표시는 한 번만 적힌다
    expect(xml(must(mergeEntries(doc, '순자', '맹자')))).toContain('<persName ref="#맹자">두 선생');
    expect(mergeEntries(doc, '순자_책', '순자').ok).toBe(false);
    // 종류를 바꾸면 자리도 옮긴다
    const moved = must(changeEntry(doc, '논자_미상', { ...entriesOf(doc)[2]!, kind: '집단' }));
    expect(xml(moved)).toContain('<listOrg type="집단">');
    const gone = removeEntry(doc, '맹자');
    for (const next of [renamed, merged, moved, gone]) expect(bodyOf(next)).toEqual(bodyOf(doc));
    queue.add('고치고 합친 전거', [renamed, merged, moved, gone].map(xml));
  });
  it('항목을 없애면 연결만 풀린다', () => {
    const doc = removeEntry(linked(), '맹자');
    expect(records(doc)).toHaveLength(9);
    expect(xml(doc)).toContain('<persName ref="#순자">두 선생</persName>');
    expect(xml(doc)).toContain('<persName>맹자</persName>');
  });
  it('ref를 쓸 수 없는 요소로 바꾸면 연결도 풀려 문서가 유효하다', () => {
    const doc = linked();
    const changed = changeSpan(doc, keyOf(doc, '두 선생'), { element: 'quote', type: undefined });
    expect(xml(changed)).toContain('<quote>두 선생</quote>');
    queue.add('요소를 바꾼 연결', [xml(changed)]);
  });
  it('화자가 전거 항목이 되어도 발언의 화자는 그대로다', () => {
    const doc = dialogue();
    const [person] = peopleOf(doc);
    expect(suggestId(doc, person!.name, '인물')).toBe(person!.id);
    const made = must(addEntry(doc, draft(person!.id, person!.name)));
    expect(
      peopleOf(made)
        .map((p) => p.name)
        .sort(),
    ).toEqual(
      peopleOf(doc)
        .map((p) => p.name)
        .sort(),
    );
    expect(xml(made).match(new RegExp(`xml:id="${person!.id}"`, 'g'))).toHaveLength(1);
    expect(addEntry(doc, draft(person!.id, '책', '저작')).ok).toBe(false);
    // 화자를 같은 이름으로 다시 정해도 새 사람이 생기지 않는다
    expect(xml(setSpeaker(made, speechKey(made), person!.name))).not.toContain(`${person!.id}-2`);
    // 없애면 헤더의 화자 목록으로 돌아간다
    const back = removeEntry(made, person!.id);
    expect(peopleOf(back)).toHaveLength(peopleOf(doc).length);
    // 전거에만 있는 인물은 화자가 아니다
    const extra = must(addEntry(doc, draft('공자', '공자')));
    expect(peopleOf(extra).map((p) => p.id)).not.toContain('공자');
    const spoken = setSpeaker(extra, speechKey(extra), '공자');
    expect(xml(spoken)).toContain('who="#공자"');
    expect(xml(spoken).match(/xml:id="공자"/g)).toHaveLength(1);
    queue.add('화자와 전거', [made, back, spoken].map(xml));
  });
});
function speechKey(doc: XmlDocument): number {
  const stack = [doc.root];
  for (let el = stack.pop(); el; el = stack.pop()) {
    if (el.name === 'sp') return el.key;
    for (const c of el.children) if (c.kind === 'element') stack.push(c);
  }
  return -1;
}

describe('데이터 꺼내기', () => {
  const all = (doc: XmlDocument) => {
    const s = source(doc);
    return [
      marksCsv(s, true),
      authorityCsv(s, true),
      relationsCsv(s, '문단', true),
      relationsCsv(s, '구획', true),
      dataJson(s),
    ];
  };
  it('같은 TEI에서는 한 글자도 다르지 않은 파일이 나온다', () => {
    const doc = linked();
    expect(all(doc)).toEqual(all(linked()));
    expect(all(parse(xml(doc)))).toEqual(all(doc));
  });
  it('행 수는 집계의 합과 같고, 쉼표가 든 구절은 감싸인다', () => {
    const doc = linked();
    const csv = marksCsv(source(doc), false);
    const rows = parseCsv(csv);
    expect(
      csv.startsWith('번호,구획,문단,화자,범주,세부 범주,구절,가리키는 대상,확신,AI 제안\r\n'),
    ).toBe(true);
    expect(marksCsv(source(doc), true)).toBe(`\uFEFF${csv}`);
    expect(rows.length - 1).toBe(tally(records(doc), table, []).total);
    expect(csv).toContain('"사람의 본성은 악하고, 선한 것은 꾸밈이다"');
    expect(rows.find((r) => r[6] === '두 선생')?.slice(7)).toEqual(['맹자 순자', '', '아니오']);
    expect(rows.find((r) => r[6] === '어떤 이')?.[8]).toBe('낮음');
  });
  it('TEI를 고치고 다시 꺼내면 바뀐 행만 달라진다', () => {
    const doc = linked();
    const before = marksCsv(source(doc), true);
    const diff = (next: XmlDocument) => changedLines(before, marksCsv(source(next), true));
    expect(diff(setLinks(doc, keyOf(doc, '두 선생'), ['맹자']))).toEqual({ added: 1, removed: 1 });
    expect(diff(mark(doc, 1, '아이', 'persName'))).toEqual({ added: 1, removed: 0 });
    expect(diff(removeTag(doc, keyOf(doc, '맹자')))).toEqual({ added: 0, removed: 1 });
  });
  it('겨냥은 가리키는 단위의 번호표가 대상이고, 전거의 횟수에는 들지 않는다', () => {
    const doc = parse(
      sample('연습_대화.xml').replace(
        '<sp xml:id="sp2" n="2" who="#제자">',
        '<sp xml:id="sp2" n="2" who="#제자" corresp="#sp1">',
      ),
    );
    const r = readTable(sample('스키마표_견본.csv'));
    if (!r.ok) throw new Error(r.message);
    const s: Source = {
      title: '',
      records: recordsOf(doc, r.table),
      entries: entriesOf(doc),
      sections: [],
    };
    expect(parseCsv(marksCsv(s, false))[1]).toEqual([
      'sp2',
      '',
      '2',
      '제자',
      '겨냥',
      '',
      '',
      'sp1',
      '',
      '아니오',
    ]);
    expect(countTargets(s.records, s.entries)).toEqual([]);
  });
  it('JSON은 세 표와 같은 내용이고 두 단위의 관계를 모두 담는다', () => {
    const doc = linked();
    const data = JSON.parse(dataJson(source(doc))) as {
      표시: { 번호: string; '가리키는 대상': string[] }[];
      전거: { 식별자: string; '나타난 횟수': number }[];
      관계: { 문단: unknown[]; 구획: unknown[] };
    };
    expect(data.표시.map((x) => x.번호)).toEqual(records(doc).map((r) => r.number));
    expect(data.표시.at(-1)?.['가리키는 대상']).toEqual(['맹자', '순자']);
    expect(data.전거.map((x) => x['나타난 횟수'])).toEqual([3, 3, 1, 1]);
    expect([data.관계.문단.length, data.관계.구획.length]).toEqual([4, 6]);
  });
});
