import { describe, expect, it } from 'vitest';
import { anchorAll } from '../src/core/annotations/anchor.ts';
import { ANSWERS, resolve, type Answer } from '../src/core/annotations/conflicts.ts';
import { readAnnotations } from '../src/core/annotations/read.ts';
import { parseBaseText } from '../src/core/base/baseText.ts';
import { parseSourceRecord } from '../src/core/base/sourceRecord.ts';
import {
  convert,
  mappedSpans,
  mappingToCsv,
  openColors,
  startMapping,
  type Mapping,
} from '../src/core/mapping/mapping.ts';
import { cleanValue, STARTER_ELEMENTS } from '../src/core/tei/elements.ts';
import { EMPTY_HEADER, readHeader, writeHeader } from '../src/core/tei/header.ts';
import { createSkeleton } from '../src/core/tei/skeleton.ts';
import {
  addTag,
  changeTag,
  memoOf,
  removeTag,
  setMemo,
  usedTags,
} from '../src/core/tei/tagging.ts';
import { plainText, unitsOf } from '../src/core/tei/units.ts';
import { validateTei } from '../src/core/validation/validate.ts';
import { serialize } from '../src/core/xml/serialize.ts';
import { descendants, type XmlDocument } from '../src/core/xml/tree.ts';
import { changedLines, parse, sample, XmllintQueue } from './helpers/index.ts';

const lint = new XmllintQueue();
const record = parseSourceRecord(sample('출처기록.md'));
const header = { ...EMPTY_HEADER, ...record.fields };
const skeleton = (name = '기준텍스트.txt') => createSkeleton(parseBaseText(sample(name)), header);
const xml = (doc: XmlDocument) => serialize(doc).text;
const texts = (doc: XmlDocument) => unitsOf(doc).map((u) => u.text);
const unit = (doc: XmlDocument, i: number) => unitsOf(doc)[i]!;

function tag(doc: XmlDocument, i: number, words: string, element: string, type = '', memo = '') {
  const u = unit(doc, i);
  const start = u.text.indexOf(words);
  const r = addTag(doc, {
    unitKey: u.el.key,
    start,
    end: start + words.length,
    element,
    type,
    memo,
  });
  if (!r.ok) throw new Error(r.reason);
  return r;
}

describe('뼈대와 헤더', () => {
  it('두 꼴의 기준 텍스트 모두 유효하고, 문단마다 번호와 번호표가 있다', async () => {
    const docs = [xml(skeleton()), xml(skeleton('기준텍스트_번호있음.txt'))];
    lint.add('뼈대', docs);
    for (const d of docs) expect((await validateTei(d)).valid).toBe(true);
    expect(docs[0]).toContain('<p xml:id="p1" n="1">사람은');
    expect(docs[1]).toContain('<head>〈기억과 기록〉</head>');
  });

  it('헤더의 칸을 읽은 그대로 돌려준다', () => {
    expect(readHeader(skeleton())).toEqual({ ...header });
  });

  it('빈 헤더, 모두 채운 헤더, 채웠다 지운 헤더가 유효하다', () => {
    const base = createSkeleton(parseBaseText(''), EMPTY_HEADER);
    const full = Object.fromEntries(Object.keys(EMPTY_HEADER).map((k) => [k, `값 ${k} <&"`]));
    const filled = writeHeader(base, { ...EMPTY_HEADER, ...full });
    expect(readHeader(filled)).toEqual(full);
    lint.add('헤더', [base, filled, writeHeader(filled, EMPTY_HEADER)].map(xml));
  });

  it('한 칸을 고치면 그 줄만 바뀌고, 다른 도구가 적은 것은 남는다', () => {
    const before = skeleton();
    const after = writeHeader(before, { ...readHeader(before), publisher: '새 출판사' });
    expect(changedLines(xml(before), xml(after))).toEqual({ added: 1, removed: 1 });
    const foreign = parse(
      `<TEI xmlns="http://www.tei-c.org/ns/1.0"><teiHeader><fileDesc><titleStmt><title>가</title><funder>나</funder></titleStmt><editionStmt><p>초판</p></editionStmt><publicationStmt><p>다</p></publicationStmt><sourceDesc><p>옛 책</p></sourceDesc></fileDesc><revisionDesc><change>라</change></revisionDesc></teiHeader><text><body><p>마</p></body></text></TEI>`,
    );
    const edited = xml(writeHeader(foreign, { ...readHeader(foreign), author: '바' }));
    for (const s of [
      '<funder>나</funder>',
      '초판',
      '<note type="원래기록">옛 책</note>',
      '라</change>',
      '<author>바</author>',
    ])
      expect(edited).toContain(s);
    lint.add('남의 헤더', [edited]);
    expect(xml(writeHeader(foreign, readHeader(foreign)))).toBe(xml(foreign));
  });
});

describe('태그 붙이기와 떼기', () => {
  it('일곱 요소를 서로 어떻게 겹쳐도 유효하다', () => {
    const docs: string[] = [];
    for (const outer of STARTER_ELEMENTS)
      for (const inner of STARTER_ELEMENTS) {
        const a = tag(skeleton(), 0, '사람은 잊지 않으려고', outer.name, '겉', '겉 메모');
        docs.push(xml(tag(a.doc, 0, '잊지', inner.name, '속', '속 메모').doc));
      }
    lint.add('일곱 요소', docs);
  });

  it('태그 하나는 저장된 글의 한 줄만 바꾸고, 떼면 원래대로 돌아온다', () => {
    const doc = skeleton();
    const { doc: tagged, key } = tag(doc, 1, '왕의 대답', 'term', '', '찾아볼 것');
    expect(changedLines(xml(doc), xml(tagged))).toEqual({ added: 1, removed: 1 });
    expect(xml(tagged)).toContain(
      '<term xml:id="m1">왕의 대답</term><note type="메모" target="#m1">찾아볼 것</note>은 뜻밖',
    );
    expect(xml(removeTag(tagged, key))).toBe(xml(doc));
    expect(texts(tagged)).toEqual(texts(doc));
  });

  it('메모를 고치고 지운다. 지우면 번호표도 사라진다', () => {
    const plain = tag(skeleton(), 0, '사람은', 'term');
    const withMemo = setMemo(plain.doc, plain.key, '하나');
    expect(memoOf(withMemo, plain.key)).toBeDefined();
    expect(xml(setMemo(withMemo, plain.key, '둘'))).toContain('>둘</note>');
    expect(xml(setMemo(withMemo, plain.key, ''))).toBe(xml(plain.doc));
  });

  it('구간 앞뒤의 빈칸은 빼고, 빈 구간은 붙이지 않는다', () => {
    const doc = skeleton();
    const unitKey = unit(doc, 0).el.key;
    const r = addTag(doc, { unitKey, start: 3, end: 7, element: 'term' });
    expect(r.ok && xml(r.doc)).toContain('사람은 <term>잊지</term> 않으려고');
    expect(addTag(doc, { unitKey, start: 3, end: 4, element: 'term' })).toMatchObject({
      ok: false,
      reason: 'empty',
    });
  });

  it('엇갈리면 붙이지 않고 어느 태그와 엇갈렸는지 알려 준다', () => {
    const { doc } = tag(skeleton(), 0, '사람은 잊지', 'term');
    const r = addTag(doc, { unitKey: unit(doc, 0).el.key, start: 4, end: 11, element: 'seg' });
    expect(r).toMatchObject({ ok: false, reason: 'crossing', range: { start: 0, end: 6 } });
  });

  it('메모가 달린 태그를 바깥에서 감싸면 메모도 함께 들어간다', () => {
    const { doc } = tag(skeleton(), 0, '잊지 않으려고', 'term', '', '메모');
    expect(xml(tag(doc, 0, '사람은 잊지 않으려고', 'seg', '주장').doc)).toContain(
      '<seg type="주장">사람은 <term xml:id="m1">잊지 않으려고</term><note type="메모" target="#m1">메모</note></seg> 적는다',
    );
  });

  it('이름과 값을 바꾸고, 쓴 이름을 센다', () => {
    const { doc, key } = tag(skeleton(), 0, '사람은', 'term');
    const changed = changeTag(doc, key, { element: 'seg', type: '핵심 주장' });
    expect(xml(changed)).toContain('<seg type="핵심주장">사람은</seg>');
    expect(usedTags(changed, ['seg', 'term'])).toMatchObject([
      { spec: { element: 'seg', type: '핵심주장' }, count: 1 },
    ]);
    expect(cleanValue(' 가\t나\u00a0다\u200b ')).toBe('가나다');
  });

  it('무작위로 붙이고 떼어도 본문은 그대로이고 언제나 유효하며 다시 열어도 같다', async () => {
    let seed = 42;
    const random = (n: number) => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
    const original = texts(skeleton('기준텍스트_번호있음.txt'));
    const docs: string[] = [];
    for (let round = 0; round < 40; round++) {
      let doc = skeleton('기준텍스트_번호있음.txt');
      const keys: number[] = [];
      for (let step = 0; step < 25; step++) {
        const u = unit(doc, random(original.length));
        const start = random(u.text.length);
        const r = addTag(doc, {
          unitKey: u.el.key,
          start,
          end: start + 1 + random(40),
          element: STARTER_ELEMENTS[random(7)]!.name,
          type: random(2) ? '값 ' + random(9) : '',
          memo: random(3) ? '' : `메모 ${step}`,
        });
        if (r.ok) keys.push(((doc = r.doc), r.key));
        if (keys.length > 0 && random(4) === 0)
          doc = removeTag(doc, keys.splice(random(keys.length), 1)[0]!);
      }
      expect(texts(doc)).toEqual(original);
      const saved = xml(doc);
      expect(xml(parse(saved))).toBe(saved);
      docs.push(saved);
    }
    lint.add('무작위', docs);
    for (const d of docs.slice(0, 10)) expect((await validateTei(d)).errors).toEqual([]);
  });
});

describe('주석에서 태그로', () => {
  const load = (name: string) => {
    const file = readAnnotations(sample(name));
    if (!file.ok) throw new Error(file.message);
    return file.annotations;
  };
  const fill = (m: Mapping): Mapping => ({
    ...m,
    rows: Object.fromEntries(
      Object.entries(m.rows).map(([color, r]) => [
        color,
        {
          ...r,
          choice:
            color === '분홍'
              ? { element: 'term' }
              : { element: 'seg', type: color === '노랑' ? '주장' : '근거' },
        },
      ]),
    ),
  });

  it('대응표를 다 채우기 전에는 무엇이 남았는지 안다', () => {
    const list = load('주석_기본.csv');
    expect(openColors(startMapping(list), list)).toEqual(['노랑', '초록', '분홍']);
    const m = fill(startMapping(list));
    expect(openColors(m, list)).toEqual([]);
    const noType = {
      ...m,
      rows: { ...m.rows, 노랑: { ...m.rows['노랑']!, choice: { element: 'seg' } } },
    };
    expect(openColors(noType, list)).toEqual(['노랑']);
  });

  it('견본 주석 열 건이 모두 옮겨지고, 예외도 지켜진다', async () => {
    const list = load('주석_기본.csv');
    const m: Mapping = {
      ...fill(startMapping(list)),
      exceptions: { a8: { element: 'persName' }, a2: 'skip' },
    };
    const anchored = anchorAll(parseBaseText(sample('기준텍스트.txt')), list);
    const { doc, added } = convert(skeleton(), mappedSpans(m, anchored), list, m);
    const out = xml(doc);
    expect(added).toBe(9);
    expect(out).toContain(
      '<seg xml:id="m2" type="주장">기록은 기억을 지키는 것인가, 아니면 기억을 바꾸는 것인가</seg><note type="메모" target="#m2">핵심 물음</note>.',
    );
    expect(out).toContain('조선의 <persName xml:id="m5">사관</persName>');
    expect(out).toContain('보여 주는 <term xml:id="m7">거울</term>');
    lint.add('견본 변환', [out]);
    expect((await validateTei(out)).valid).toBe(true);
    expect(xml(convert(skeleton(), mappedSpans(m, anchored), list, m).doc)).toBe(out);
    expect(mappingToCsv(m, list)).toContain('분홍,,persName,,,사관');
  });

  it('엇갈림 견본: 어느 답을 골라도 유효하고 본문이 그대로다', () => {
    const list = load('주석_엇갈림.csv');
    const m = fill(startMapping(list));
    const spans = mappedSpans(m, anchorAll(parseBaseText(sample('기준텍스트.txt')), list));
    const docs: string[] = [];
    const go = (answers: Answer[]) => {
      const r = resolve(spans, answers);
      if (r.question) {
        for (const a of ANSWERS[r.question.kind]) go([...answers, a]);
        return;
      }
      const { doc, blocked } = convert(skeleton(), r.spans, list, m);
      expect(blocked).toEqual([]);
      expect(texts(doc)).toEqual(texts(skeleton()));
      docs.push(xml(doc));
    };
    go([]);
    expect(docs.length).toBeGreaterThanOrEqual(4 * 6 * 4);
    lint.add('엇갈림', docs);
  });

  it('색 없는 메모(포스트잇)는 처음부터 note이고 구간은 seg로 남는다', () => {
    const list = [{ ...load('주석_기본.csv')[0]!, color: '' }];
    const m = startMapping(list);
    expect(openColors(m, list)).toEqual([]);
    const spans = mappedSpans(m, anchorAll(parseBaseText(sample('기준텍스트.txt')), list));
    expect(xml(convert(skeleton(), spans, list, m).doc)).toContain('</seg><note type="메모"');
  });

  it('메모의 말은 본문으로 세지 않는다', () => {
    const { doc } = tag(skeleton(), 0, '사람은', 'term', '', '긴 메모');
    const all = [...descendants(doc.root)].map(plainText).join('');
    expect(all).not.toContain('긴 메모');
  });
});

describe('xmllint와 공식 tei_all.rng', () => {
  it('위의 테스트가 만든 모든 문서가 기대한 대로다', () => {
    expect(lint.size).toBeGreaterThanOrEqual(192);
    expect(lint.run()).toEqual([]);
  });
});
