import { describe, expect, it } from 'vitest';
import { parseBaseText } from '../src/core/base/baseText.ts';
import { decodeText } from '../src/core/base/decode.ts';
import { mappingToCsv, startMapping } from '../src/core/mapping/mapping.ts';
import {
  decisionLine,
  latestRulebook,
  readMarkdown,
  rulebookTemplate,
} from '../src/core/rulebook/rulebook.ts';
import { fromUsedTags, readTable, tableToCsv } from '../src/core/schema-table/csv.ts';
import {
  changeSpan,
  ensureId,
  markSpan,
  marksOf,
  markWords,
  reassign,
  removeMark,
  setAttribute,
  setUnitValue,
  straysOf,
  unitList,
  type SpanRequest,
} from '../src/core/schema-table/marks.ts';
import {
  choiceLabel,
  choicesOf,
  newCategory,
  parseValues,
  problemOf,
  renamedTo,
  rowFor,
  typesOf,
  usableRows,
  type SchemaTable,
} from '../src/core/schema-table/table.ts';
import { changeUnit, dissolve, makeUnit } from '../src/core/structure/structure.ts';
import { setSpeaker } from '../src/core/structure/people.ts';
import { MORE_ELEMENTS, STARTER_ELEMENTS, UNIT_ELEMENTS } from '../src/core/tei/elements.ts';
import { EMPTY_HEADER } from '../src/core/tei/header.ts';
import { createSkeleton } from '../src/core/tei/skeleton.ts';
import { unitsOf } from '../src/core/tei/units.ts';
import { validateTei } from '../src/core/validation/validate.ts';
import { serialize } from '../src/core/xml/serialize.ts';
import type { XmlDocument } from '../src/core/xml/tree.ts';
import { dialogue, parse, sample, XmllintQueue } from './helpers/index.ts';

const lint = new XmllintQueue();
const xml = (doc: XmlDocument) => serialize(doc).text;
const read = (csv: string): SchemaTable => {
  const r = readTable(csv);
  if (!r.ok) throw new Error(r.message);
  return r.table;
};
const plain = (t: SchemaTable) => t.rows.map(({ id: _id, ...r }) => r);
const lesson = read(sample('스키마표_견본.csv'));

const span = (doc: XmlDocument, words: string, more: Partial<SpanRequest> = {}) => {
  const line = unitsOf(doc).find((u) => u.text.includes(words))!;
  const start = line.text.indexOf(words);
  const r = markSpan(doc, {
    element: 'seg',
    type: '받는방식',
    unitKey: line.el.key,
    start,
    end: start + words.length,
    ...more,
  });
  if (!r.ok) throw new Error(r.reason);
  return r;
};

describe('스키마표.csv', () => {
  it('교안의 견본을 읽는다', () => {
    expect(plain(lesson).map((r) => [r.name, r.element, r.kind, r.types, r.subtypes])).toEqual([
      ['발언의 종류', 'sp', 'values', ['질문', '답변', '진술'], []],
      ['겨냥', 'sp', 'pointer', [], []],
      ['받는 방식', 'seg', 'values', ['받는방식'], ['되물음', '반례', '일반화', '요약']],
    ]);
  });

  it('쓰고 다시 읽으면 같고, 쓴 글도 같다. 엑셀이 한글을 알아보게 BOM과 CRLF로 적는다', () => {
    const table: SchemaTable = {
      extraColumns: ['비고'],
      rows: [
        ...lesson.rows.map((r) => ({ ...r, extra: ['나의 말'] })),
        newCategory({
          name: '쉼표, "따옴표"',
          element: 'term',
          types: ['자유'],
          subtypes: ['정의', '사용'],
          definition: '두 줄\n정의',
          example: '“가”, 나',
          extra: [''],
        }),
      ],
    };
    const csv = tableToCsv(table);
    expect(
      csv.startsWith('\uFEFF범주,요소,속성의 종류,type의 값,세부 분류의 값,정의,예,비고\r\n'),
    ).toBe(true);
    const again = read(csv);
    expect(plain(again)).toEqual(plain(table));
    expect(again.extraColumns).toEqual(['비고']);
    expect(tableToCsv(again)).toBe(csv);
    expect(sample('스키마표_견본.csv')).toBe(
      decodeText(new TextEncoder().encode(tableToCsv(lesson))).text,
    );
  });

  it('사람과 엑셀이 고친 표도 읽는다: 열의 차례, 탭 구분, 꺾쇠, 다른 구분 기호, 교안의 말', () => {
    const t = read(
      '정의\t범주\t요소\t속성의 종류\ttype의 값\t세부 분류(subtype)의 값 목록\n' +
        '가\t발언의 종류\t<sp>\t값 목록에서 고름\t질문, 답 변|진술(ana 속성에 기록)\t(없음)\n' +
        '\t\t\t\t\t\n' +
        '나\t겨냥\tsp\t다른단위\t(없음)\t-\n',
    );
    expect(
      plain(t).map((r) => [r.name, r.element, r.kind, r.types, r.subtypes, r.definition]),
    ).toEqual([
      ['발언의 종류', 'sp', 'values', ['질문', '답변', '진술'], [], '가'],
      ['겨냥', 'sp', 'pointer', [], [], '나'],
    ]);
    expect(readTable('이름,나이\n가,1')).toMatchObject({ ok: false });
    expect(readTable('')).toMatchObject({ ok: false });
    expect(parseValues('되물음/반례 ;요약\n되물음')).toEqual(['되물음', '반례', '요약']);
  });

  it('5주차의 대응표에서 시작한다. 메모와 옮기지 않은 색은 빠진다', () => {
    const mapping = {
      ...startMapping([]),
      rows: {
        노랑: { choice: { element: 'seg', type: '핵심 주장' }, meaning: '주장', reason: '' },
        분홍: { choice: { element: 'term' }, meaning: '모르는 말', reason: '' },
        빨강: { choice: { element: 'term' }, meaning: '중요한 말', reason: '' },
        초록: { choice: 'skip' as const, meaning: '좋은 문장', reason: '' },
        포스트잇: { choice: { element: 'note' }, meaning: '', reason: '' },
      },
    };
    const r = readTable(mappingToCsv(mapping, []));
    expect(r).toMatchObject({ ok: true, from: 'mapping' });
    expect(r.ok && plain(r.table).map((x) => [x.name, x.element, x.types, x.definition])).toEqual([
      ['핵심주장', 'seg', ['핵심주장'], '주장'],
      ['모르는 말', 'term', [], '모르는 말, 중요한 말'],
    ]);
    const used = fromUsedTags([
      { element: 'persName', type: undefined, example: '메논' },
      { element: 'seg', type: '물음', example: '덕이란' },
    ]);
    expect(plain(used).map((x) => [x.name, x.example])).toEqual([
      ['인물의 이름', '메논'],
      ['물음', '덕이란'],
    ]);
  });
});

describe('표에서 메뉴로', () => {
  it('값마다 하나씩 놓이고, 값을 비우면 범주의 이름이 값이 된다', () => {
    expect(choicesOf(lesson).map(choiceLabel)).toEqual([
      '질문',
      '답변',
      '진술',
      '겨냥',
      '받는 방식',
    ]);
    const of = (fields: Parameters<typeof newCategory>[0]) => typesOf(newCategory(fields));
    expect(of({ name: '핵심 주장', element: 'seg' })).toEqual(['핵심주장']);
    expect(of({ name: '인물', element: 'persName' })).toEqual([undefined]);
    // subtype은 type 없이 쓸 수 없다
    expect(of({ name: '인물', element: 'persName', subtypes: ['긍정'] })).toEqual(['인물']);
    expect(of({ name: '전언', element: 'said' })).toEqual(['전언']);
    expect(of({ name: '겨냥', element: 'sp', kind: 'pointer', types: ['가'] })).toEqual([
      undefined,
    ]);
  });

  it('덜 적었거나 겹치는 행은 메뉴에 놓지 않고 까닭을 안다', () => {
    const rows = [
      newCategory({ name: '', element: 'seg' }),
      newCategory({ name: '가' }),
      newCategory({ name: '나', element: 'table' }),
      newCategory({ name: '다', element: 'note' }),
      newCategory({ name: '라', element: 'seg', types: ['주장', '반론'] }),
      newCategory({ name: '마', element: 'seg', types: ['반론'] }),
      newCategory({ name: '바', element: 'sp', kind: 'pointer' }),
      newCategory({ name: '사', element: 'sp', kind: 'pointer' }),
      newCategory({ name: '아', element: 'sp' }),
    ];
    const table = { rows, extraColumns: [] };
    expect(rows.map((r) => problemOf(table, r))).toEqual([
      'name',
      'element',
      'unsupported',
      'unsupported',
      undefined,
      'same',
      undefined,
      'second-pointer',
      undefined,
    ]);
    expect(usableRows(table).map((r) => r.name)).toEqual(['라', '바', '아']);
  });

  it('이름을 바꾼 것은 알아보고, 나누거나 합친 것은 짐작하지 않는다', () => {
    const before = read(tableToCsv(lesson));
    const edit = (i: number, change: object): SchemaTable => ({
      ...before,
      rows: before.rows.map((r, k) => (k === i ? { ...r, ...change } : r)),
    });
    const old = { element: 'seg', kind: 'values', type: '받는방식' } as const;
    expect(renamedTo(before, edit(2, { types: ['응답방식'] }), old)?.type).toBe('응답방식');
    expect(
      renamedTo(before, edit(2, { subtypes: ['되묻기', '반례', '일반화', '요약'] }), {
        ...old,
        subtype: '되물음',
      })?.subtype,
    ).toBe('되묻기');
    const ask = { element: 'sp', kind: 'values', type: '질문' } as const;
    expect(renamedTo(before, edit(0, { types: ['물음', '대답', '진술'] }), ask)).toBeUndefined();
    expect(renamedTo(before, { ...before, rows: before.rows.slice(1) }, ask)).toBeUndefined();
  });
});

describe('범주를 문서에 붙이기', () => {
  it('교안의 모양대로 적힌다: 발언의 종류는 ana, 겨냥은 corresp, 확신은 cert', async () => {
    let doc = dialogue();
    const [first, second] = unitList(doc);
    const before = xml(doc);
    const { id, doc: same } = ensureId(doc, first!.key);
    expect([id, same]).toEqual(['sp1', doc]);
    doc = setUnitValue(doc, second!.key, undefined, { type: '답변' });
    doc = setAttribute(doc, second!.key, 'corresp', '#sp1');
    doc = setAttribute(doc, second!.key, 'cert', 'low');
    expect(xml(doc)).toContain(
      '<sp xml:id="sp2" n="2" ana="#답변" who="#제자" corresp="#sp1" cert="low">',
    );
    expect(xml(doc)).toContain(
      '<taxonomy xml:id="스키마표">\n          <category xml:id="답변">\n            <catDesc>답변</catDesc>',
    );
    lint.add('발언의 범주', [xml(doc)]);
    // oXide의 덧붙은 규칙(가리킨 번호표가 있는가)도 말이 없다
    const verdict = await validateTei(xml(doc));
    expect([verdict.valid, verdict.warnings]).toEqual([true, []]);
    // 값을 바꾸면 안 쓰는 이름은 헤더에서 빠지고, 모두 떼면 처음과 같다
    doc = setUnitValue(doc, second!.key, '답변', { type: '질문', subtype: '되물음' });
    expect(xml(doc)).toContain('ana="#질문 #질문.되물음"');
    expect(xml(doc)).not.toContain('답변');
    lint.add('세부 분류가 있는 ana', [xml(doc)]);
    expect(marksOf(doc).map((m) => markWords(doc, m))).toEqual(['질문·되물음', '→ 발언 1 스승']);
    for (const m of marksOf(doc)) doc = removeMark(doc, m);
    expect(xml(setAttribute(doc, second!.key, 'cert', undefined))).toBe(before);
  });

  it('범주의 이름이 화자의 이름과 같아도 번호표가 겹치지 않는다', () => {
    let doc = dialogue();
    const [first, second] = unitList(doc);
    doc = setUnitValue(doc, first!.key, undefined, { type: '스승' });
    doc = setUnitValue(doc, second!.key, undefined, { type: '3차' });
    expect(xml(doc)).toContain('ana="#스승-2" who="#스승"');
    expect(marksOf(doc).map((m) => m.type)).toEqual(['스승', '3차']);
    const again = parse(xml(doc));
    expect(marksOf(again).map((m) => m.type)).toEqual(['스승', '3차']);
    // 뒤에 온 화자도 범주의 번호표를 비켜 간다
    doc = setSpeaker(doc, first!.key, '범주3차');
    lint.add('이름이 겹치는 범주', [xml(doc)]);
    expect(marksOf(doc).map((m) => m.type)).toEqual(['스승', '3차']);
  });

  it('구절의 범주: 세부 분류, 가리킴, 확신, 메모', () => {
    const start = dialogue();
    const r = span(start, '안다고 말할 수 있습니다', {
      subtype: '되물음',
      target: 'sp1',
      cert: 'medium',
      memo: '되받는 말',
    });
    expect(xml(r.doc)).toContain(
      '<seg xml:id="m1" type="받는방식" subtype="되물음" corresp="#sp1" cert="medium">안다고',
    );
    const changed = changeSpan(r.doc, r.key, { element: 'said', type: '전언', subtype: '남의 말' });
    expect(xml(changed)).toContain('<said xml:id="m1" ana="#전언 #전언.남의말">안다고');
    expect(xml(changed)).toContain('<note type="메모" target="#m1">되받는 말</note>');
    lint.add('구절의 범주', [xml(r.doc), xml(changed)]);
    expect(xml(removeMark(changed, marksOf(changed)[0]!))).toBe(xml(start));
  });

  it('표에서 고를 수 있는 모든 요소가 유효하게 붙는다', () => {
    for (const { name } of [...STARTER_ELEMENTS, ...MORE_ELEMENTS]) {
      if (name === 'note') continue;
      const r = span(dialogue(), '본 것을 오늘도', {
        element: name,
        type: '가',
        subtype: '나',
        target: 'sp1',
        cert: 'high',
      });
      lint.add(name, [xml(r.doc)]);
      expect(marksOf(r.doc)).toMatchObject([
        { element: name, type: '가', subtype: '나', target: 'sp1', cert: 'high' },
      ]);
    }
    const saying = createSkeleton(parseBaseText('가\n나\n다'), EMPTY_HEADER);
    const lines = unitsOf(saying)
      .slice(0, 2)
      .map((u) => ({ unitKey: u.el.key, start: 0, end: 1 }));
    const made = makeUnit(saying, { kind: 'saying', ranges: lines });
    if (!made.ok) throw new Error();
    for (const { name } of UNIT_ELEMENTS) {
      let doc = name === 'sp' ? dialogue() : name === 'p' ? saying : made.doc;
      const unit = unitList(doc)[0]!;
      doc = setUnitValue(doc, unit.key, undefined, { type: '비유', subtype: '직유' });
      doc = setAttribute(doc, unit.key, 'corresp', `#${unitList(doc)[1]!.id}`);
      expect(marksOf(doc).map((m) => [m.element, m.kind])).toEqual([
        [name, 'values'],
        [name, 'pointer'],
      ]);
      // 조목이라는 구조의 이름은 그대로다
      if (name === 'div') expect(xml(doc)).toContain('type="조목" ana="#비유 #비유.직유"');
      lint.add(name, [xml(doc)]);
    }
  });

  it('가리킨 단위를 풀거나 바꾸어도 가리키는 곳이 끊어지지 않고, 범주는 새 단위로 따라간다', () => {
    let doc = dialogue();
    const units = unitList(doc);
    doc = setUnitValue(doc, units[1]!.key, undefined, { type: '답변' });
    doc = setAttribute(doc, units[1]!.key, 'corresp', '#sp1');
    const loose = dissolve(doc, units[0]!.key);
    expect(xml(loose)).toContain('corresp="#p1"');
    expect(straysOf(loose, lesson)).toEqual([]);
    const changed = changeUnit(doc, units[1]!.key, 'saying');
    if (!changed.ok) throw new Error();
    expect(xml(changed.doc)).toMatch(/type="조목" ana="#답변" corresp="#sp1"/);
    lint.add('바꾼 단위', [xml(loose), xml(changed.doc)]);
  });
});

describe('표에 없는 이름', () => {
  it('까닭별로 모으고, 옮기면 사라진다. 메모와 확신은 남는다', () => {
    let doc = dialogue();
    const units = unitList(doc);
    doc = setUnitValue(doc, units[0]!.key, undefined, { type: '질문' });
    doc = setAttribute(doc, units[1]!.key, 'corresp', '#sp9');
    doc = span(doc, '어제 본 것을', { type: '비판', cert: 'low', memo: '망설임' }).doc;
    doc = span(doc, '기억한 것이냐', { type: '반박' }).doc;
    doc = span(doc, '직접 본 것은', { subtype: '비유' }).doc;
    doc = span(doc, '기억하고 있는 한', { subtype: '반례' }).doc;
    const found = straysOf(doc, lesson);
    expect(found.map((s) => [s.id, s.marks.length])).toEqual([
      ['target/sp/pointer//sp9', 1],
      ['subtype/seg/values/받는방식/비유', 1],
      ['category/seg/values/비판', 1],
      ['category/seg/values/반박', 1],
    ]);
    lint.add('표에 없는 이름이 있어도 유효하다', [xml(doc)]);

    // 9주차의 예: 비판과 반박을 반론으로 합친다. 옛 이름은 세부 분류로 남길 수 있다
    const table: SchemaTable = {
      ...lesson,
      rows: [...lesson.rows, newCategory({ name: '반론', element: 'seg', subtypes: ['비판'] })],
    };
    const row = table.rows.at(-1)!;
    doc = reassign(doc, found[2]!.marks, { row, type: '반론', subtype: '비판' });
    doc = reassign(doc, found[3]!.marks, { row, type: '반론' });
    doc = reassign(doc, found[1]!.marks, { row: lesson.rows[2]!, type: '받는방식' });
    expect(xml(doc)).toContain('<seg xml:id="m1" type="반론" subtype="비판" cert="low">');
    expect(straysOf(doc, table).map((s) => s.reason)).toEqual(['target']);
    lint.add('합친 뒤', [xml(doc)]);
  });

  it('메모, 각주, 임시 묶음, 조목, 주석 단위의 본문은 알리지 않는다', () => {
    const start = createSkeleton(parseBaseText(sample('구조견본_다.txt')), EMPTY_HEADER);
    const [a, b] = unitsOf(start);
    const r = makeUnit(start, {
      kind: 'gloss',
      ranges: [a!, b!].map((u) => ({ unitKey: u.el.key, start: 0, end: u.text.length })),
    });
    if (!r.ok) throw new Error();
    expect(xml(r.doc)).toContain('type="나머지"');
    expect(straysOf(r.doc, lesson)).toEqual([]);
  });

  it('행을 찾을 때 단위의 가리킴과 값은 따로다', () => {
    const base = { element: 'sp' } as const;
    expect(rowFor(lesson, { ...base, kind: 'pointer' })?.name).toBe('겨냥');
    expect(rowFor(lesson, { ...base, kind: 'values', type: '답변' })?.name).toBe('발언의 종류');
    expect(rowFor(lesson, { ...base, kind: 'values', type: '감탄' })).toBeUndefined();
  });
});

describe('규칙서', () => {
  it('양식에는 교안의 여섯 항목이 있고, 표에 적은 정의와 예가 옮겨진다', () => {
    const text = rulebookTemplate(lesson);
    expect([...text.matchAll(/^## (.+)$/gm)].map((m) => m[1])).toEqual([
      '물음',
      '범주별 기준',
      '구간의 범위',
      '결정의 기록',
      '확신의 정도',
      '이번 판에서 바뀐 것',
    ]);
    expect(text).toContain('### 받는 방식\n\n- 정의: 질문이 앞선 답변의');
    expect(text).toContain('- 비슷하지만 표시하지 않는 경우: ');
  });

  it('결정의 기록 한 줄은 양식의 표에 이어진다', () => {
    const line = decisionLine({
      place: '발언 3',
      quote: '어제 본 것을\n오늘도',
      decision: '받는 방식·되물음, 확신 낮음',
      reason: '가|나',
      date: '2027-04-15',
    });
    expect(line).toBe(
      '| 발언 3 | “어제 본 것을 오늘도” | 받는 방식·되물음, 확신 낮음 | 가\\|나 | 2027-04-15 |',
    );
    const text = rulebookTemplate(lesson).replace(
      '| --- | --- | --- | --- | --- |',
      (m) => `${m}\n${line}`,
    );
    const table = readMarkdown(text).find((b) => b.kind === 'table');
    expect(table).toMatchObject({
      rows: [
        ['위치', '구절', '결정', '이유', '날짜'],
        ['발언 3', {}, {}, '가|나', '2027-04-15'],
      ].map((r) => (r.length ? expect.any(Array) : r)),
    });
    expect(table?.kind === 'table' && table.rows[1]?.[3]).toBe('가|나');
  });

  it('가장 뒤의 판을 고른다', () => {
    expect(latestRulebook(['발표자료.md', '규칙서_2판.md', '규칙서_10판.md', '스키마표.csv'])).toBe(
      '규칙서_10판.md',
    );
    expect(latestRulebook(['발표자료.md'])).toBeUndefined();
  });
});

describe('xmllint와 공식 tei_all.rng', () => {
  it('위의 테스트가 만든 모든 문서가 유효하다', () => {
    expect(lint.size).toBeGreaterThanOrEqual(22);
    expect(lint.run()).toEqual([]);
  });
});
