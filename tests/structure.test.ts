import { describe, expect, it } from 'vitest';
import { parseBaseText } from '../src/core/base/baseText.ts';
import { isWhole } from '../src/core/structure/blocks.ts';
import { genreInUse, type UnitKind } from '../src/core/structure/kinds.ts';
import { outlineOf, summarize, type OutlineNode } from '../src/core/structure/outline.ts';
import { peopleOf, setSpeaker } from '../src/core/structure/people.ts';
import { findSpeaker, speakerName } from '../src/core/structure/speaker.ts';
import { CROSSING_ANSWERS, resolveCrossing } from '../src/core/structure/split.ts';
import {
  changeUnit,
  dissolve,
  footnotePlaces,
  joinable,
  joinPrevious,
  makeUnit,
  type StructureRequest,
} from '../src/core/structure/structure.ts';
import { EMPTY_HEADER, readHeader, writeHeader } from '../src/core/tei/header.ts';
import { createSkeleton } from '../src/core/tei/skeleton.ts';
import { addTag, usedTags } from '../src/core/tei/tagging.ts';
import { fullText, textElement, unitsOf } from '../src/core/tei/units.ts';
import { validateTei } from '../src/core/validation/validate.ts';
import { serialize } from '../src/core/xml/serialize.ts';
import { descendants, getAttr, type XmlDocument } from '../src/core/xml/tree.ts';
import { changedLines, parse, sample, XmllintQueue } from './helpers/index.ts';

const lint = new XmllintQueue();
const xml = (doc: XmlDocument) => serialize(doc).text;
const open = (text: string) =>
  createSkeleton(parseBaseText(text), { ...EMPTY_HEADER, title: '견본' });
const load = (name: string) => open(sample(`구조견본_${name}.txt`));
/** 본문의 글자. 각주는 자리를 옮기므로 차례는 보지 않는다. */
const letters = (doc: XmlDocument) =>
  [...fullText(textElement(doc)!)]
    .filter((c) => /\S/.test(c))
    .sort()
    .join('');

/** 줄의 첫 글로 찾아 고른다. words를 주면 그 줄의 그 부분만. */
const line = (doc: XmlDocument, starts: string, words?: string) => {
  const u = unitsOf(doc).find((x) => x.text.includes(starts));
  if (!u) throw new Error(`없는 줄: ${starts}`);
  const start = words ? u.text.indexOf(words) : 0;
  return { unitKey: u.el.key, start, end: words ? start + words.length : u.text.length };
};
type More = Omit<StructureRequest, 'kind' | 'ranges'>;
function make(doc: XmlDocument, kind: UnitKind, starts: readonly string[], more: More = {}) {
  const r = makeUnit(doc, { kind, ranges: starts.map((s) => line(doc, s)), ...more });
  if (!r.ok) throw new Error('refused' in r ? r.refused : '걸침');
  expect(letters(r.doc)).toBe(letters(doc));
  lint.add(`${kind} ${starts[0]}`, [xml(r.doc)]);
  return r;
}
const tree = (nodes: readonly OutlineNode[]): string =>
  nodes
    .map(
      (n) =>
        `${n.label}${n.n ? ` ${n.n}` : ''}${n.detail ? `:${n.detail}` : ''}${n.children.length ? `(${tree(n.children)})` : ''}`,
    )
    .join(' ');
const outline = (doc: XmlDocument) => tree(outlineOf(doc));

describe('대화', () => {
  const FIVE = ['너는 무엇을', '제가 직접', '어제 본', '기억하고 있는', '그렇다면 네가'];

  it('견본 가의 발언 다섯 개: 걸음마다 유효하고, 바뀌는 것은 그 발언의 줄뿐이다', async () => {
    let doc = load('가');
    lint.add('처음', [xml(doc)]);
    for (const [i, words] of FIVE.entries()) {
      const next = make(doc, 'speech', [words]).doc;
      const d = changedLines(xml(doc), xml(next));
      // p 한 줄이 sp·speaker·p·/sp 네 줄이 된다. 처음 나온 화자만 헤더에 더해진다.
      expect(d.removed).toBe(1);
      expect(d.added).toBe(4 + (i === 0 ? 7 : i === 1 ? 1 : 0));
      expect((await validateTei(xml(next))).errors).toEqual([]);
      doc = next;
    }
    expect(outline(doc)).toBe(
      [1, 2, 3, 4, 5].map((n) => `발언 ${n}:${n % 2 ? '스승' : '제자'}(문단 ${n})`).join(' '),
    );
    expect(xml(doc)).toContain(`<sp xml:id="sp1" n="1" who="#스승">
          <speaker>스승: </speaker>
          <p xml:id="p1" n="1">너는 무엇을 안다고 말할 수 있느냐?</p>
        </sp>`);
    expect(peopleOf(doc)).toEqual([
      { id: '스승', name: '스승' },
      { id: '제자', name: '제자' },
    ]);
    expect(summarize(outlineOf(doc))).toEqual({ counts: [['발언', 5]], speakers: 2, left: 0 });
    expect(xml(parse(xml(doc)))).toBe(xml(doc));
  });

  it('어느 차례로 나누어도 결과가 같고, 모두 풀면 처음 파일로 돌아온다', () => {
    const start = load('가');
    const ways = [FIVE, [...FIVE].reverse(), [2, 0, 4, 1, 3].map((i) => FIVE[i]!)];
    const bodies = ways.map((order) => {
      let doc = start;
      for (const w of order) doc = make(doc, 'speech', [w]).doc;
      const out = xml(doc);
      for (const w of order) {
        const sp = [...descendants(doc.root)].find(
          (e) => e.name === 'sp' && fullText(e).includes(w),
        )!;
        doc = dissolve(doc, sp.key);
        lint.add('발언 풀기', [xml(doc)]);
      }
      expect(xml(doc)).toBe(xml(start));
      return out.slice(out.indexOf('<text>'));
    });
    expect(new Set(bodies).size).toBe(1);
  });

  it('여러 줄을 고르면 화자가 바뀌는 곳에서 나누고, 이름 없는 줄은 앞 발언에 이어진다', () => {
    const start = open('갑: 하나.\n이어지는 말.\n을: 둘.\n갑: 셋.');
    const ranges = ['하나', '이어', '둘', '셋'];
    const { doc } = make(start, 'speech', ranges, { each: true });
    expect(outline(doc)).toBe('발언 1:갑(문단 1 문단 2) 발언 3:을(문단 3) 발언 4:갑(문단 4)');
    expect(outline(make(start, 'speech', ranges).doc)).toBe(
      '발언 1:갑(문단 1 문단 2 문단 3 문단 4)',
    );
  });

  it('이름이 따로 한 줄이면 그 줄이 speaker가 되고, 풀면 제 번호를 되찾는다', () => {
    const start = open('소크라테스\n너는 무엇을 아느냐?');
    const { doc, key } = make(start, 'speech', ['소크라테스', '너는']);
    expect(xml(doc)).toContain('<speaker xml:id="p1" n="1">소크라테스</speaker>');
    expect(xml(dissolve(doc, key))).toBe(xml(start));
  });

  it('한 문단 안의 여러 발언: 고른 부분만 나누고 앞 조각이 번호를 지킨다', () => {
    let doc = open('갑: 가냐? 을: 나다. 갑: 다냐?\n뒷줄.');
    const speak = (words: string) => {
      const r = makeUnit(doc, { kind: 'speech', ranges: [line(doc, words, words)] });
      if (!r.ok) throw new Error();
      expect(letters(r.doc)).toBe(letters(doc));
      lint.add('부분', [xml(r.doc)]);
      doc = r.doc;
    };
    speak('을: 나다.');
    expect(outline(doc)).toBe('문단 1 발언 1-2:을(문단 1-2) 문단 1-1 문단 2');
    speak('갑: 가냐?');
    speak('갑: 다냐?');
    expect(outline(doc)).toBe(
      '발언 1:갑(문단 1) 발언 1-2:을(문단 1-2) 발언 1-1:갑(문단 1-1) 문단 2',
    );
    expect(xml(doc)).toContain('<p xml:id="p2" n="2">뒷줄.</p>');
  });

  it('화자를 바꾸고 지운다. 아무도 가리키지 않는 사람은 헤더에서 빠진다', () => {
    const { doc, key } = make(load('가'), 'speech', ['너는 무엇을']);
    const renamed = setSpeaker(doc, key, '늙은 스승');
    expect(xml(renamed)).toContain('who="#늙은스승"');
    expect(xml(renamed)).toContain('<persName>늙은 스승</persName>');
    expect(xml(renamed)).toContain('<speaker>스승: </speaker>');
    expect(peopleOf(renamed)).toHaveLength(1);
    const none = setSpeaker(renamed, key, '');
    expect(xml(none)).not.toContain('profileDesc');
    const digits = setSpeaker(doc, key, '3번 (손님)');
    expect(peopleOf(digits)).toEqual([{ id: '화자3번손님', name: '3번 (손님)' }]);
    const taken = setSpeaker(doc, key, 'p2');
    expect(peopleOf(taken)[0]?.id).toBe('p2-2');
    // 헤더를 고쳐도 화자는 남는다
    const edited = writeHeader(renamed, { ...readHeader(renamed), author: '누구' });
    expect(peopleOf(edited)).toHaveLength(1);
    lint.add('화자', [renamed, none, digits, taken, edited].map(xml));
  });

  it('긴 발언에서 한 문단만 다시 고르면 앞뒤는 그 화자의 발언으로 남는다', () => {
    const start = open('갑: 하나.\n둘.\n셋.');
    const long = make(start, 'speech', ['하나', '둘', '셋']).doc;
    const middle = make(long, 'speech', ['둘'], { speaker: '을' }).doc;
    expect(outline(middle)).toBe('발언 1:갑(문단 1) 발언 2:을(문단 2) 발언 3:갑(문단 3)');
    const first = make(long, 'speech', ['하나'], { speaker: '병' }).doc;
    expect(outline(first)).toBe('발언 1:병(문단 1) 발언 2:갑(문단 2 문단 3)');
  });

  it('줄 앞의 이름을 알아본다', () => {
    expect(findSpeaker('소크라테스: 자네는')).toEqual({ name: '소크라테스', end: 7 });
    expect(findSpeaker('제자 ： 예')?.name).toBe('제자');
    expect(findSpeaker('[손님] 예')?.name).toBe('손님');
    expect(findSpeaker('손님 — 예')?.name).toBe('손님');
    expect(findSpeaker('그는 웃으며, 이렇게 말했다: 좋다')).toBeUndefined();
    expect(findSpeaker('12:30에 만났다')).toBeUndefined();
    expect(findSpeaker('스승')).toBeUndefined();
    expect(findSpeaker('스승', true)?.name).toBe('스승');
    expect(speakerName('스승: ')).toBe('스승');
  });
});

describe('논문', () => {
  it('견본 나: 제목, 절, 각주. 걸음마다 유효하고 각주는 번호 뒤에 놓인다', () => {
    const start = load('나');
    const titled = make(start, 'title', ['2. 기억과']).doc;
    expect(outline(titled)).toBe(
      '절 2:2. 기억과 앎의 관계(제목 1:2. 기억과 앎의 관계 문단 2 문단 3 문단 4)',
    );
    const { doc, key } = make(titled, 'footnote', ['1) 이 구분']);
    expect(xml(doc)).toContain(
      '기억이다.1)<note xml:id="p4" n="4" type="각주">1) 이 구분에 대해서는 제1절을 참조.</note> 그러므로',
    );
    expect(outline(doc)).toContain('문단 2(각주) 문단 3');
    expect(xml(dissolve(doc, key))).toBe(xml(titled));
    const section = [...descendants(doc.root)].find((e) => getAttr(e, 'xml:id') === 'div1')!;
    const loose = dissolve(dissolve(doc, section.key), key);
    expect(xml(loose)).toBe(xml(start));
    lint.add('풀기', [xml(loose)]);
  });

  it('각주의 자리: 같은 번호를 먼저, 없으면 앞 문단의 끝', () => {
    const doc = open('본문 11) 그리고 1) 끝.\n다음 문단이다.\n1) 각주.\n* 별표.');
    const at = (w: string) => footnotePlaces(doc, line(doc, w).unitKey);
    expect(at('각주')[0]).toMatchObject({ offset: '본문 11) 그리고 1)'.length, marker: '1)' });
    expect(at('별표')[0]).toMatchObject({ marker: undefined, offset: '다음 문단이다.'.length });
    make(doc, 'footnote', ['별표'], { place: at('별표')[1]! });
    make(doc, 'footnote', ['1) 각주', '별표']);
    expect(makeUnit(doc, { kind: 'footnote', ranges: [line(doc, '본문')] })).toMatchObject({
      refused: 'no-place',
    });
  });

  it('제목 줄을 고를 때마다 절이 나뉘고, 안쪽 절도 만든다', () => {
    let doc = open('1. 서론\n가.\n2. 본론\n나.\n2.1 세부\n다.\n3. 결론\n라.');
    doc = make(doc, 'title', ['1. 서론']).doc;
    doc = make(doc, 'title', ['3. 결론']).doc;
    doc = make(doc, 'title', ['2. 본론']).doc;
    expect(outline(doc)).toBe(
      '절 1:1. 서론(제목 1:1. 서론 문단 2) 절 2:2. 본론(제목 3:2. 본론 문단 4 문단 5 문단 6) 절 3:3. 결론(제목 7:3. 결론 문단 8)',
    );
    const inner = make(doc, 'title', ['2.1'], { level: 'inside' });
    expect(outline(inner.doc)).toContain('문단 4 절 2:2.1 세부(제목 5:2.1 세부 문단 6)) 절 3');
    // 남은 문단은 합치기로 옮긴다
    expect(joinable(inner.doc, inner.key)?.how).toBeUndefined();
  });

  it('묶음 뒤에 남은 문단은 임시 묶음에 담겨 유효하고, 그 줄은 바뀌지 않는다', () => {
    const start = open('가.\n나.\n다.\n라.\n마.');
    const one = make(start, 'section', ['나.', '다.']).doc;
    expect(outline(one)).toBe('문단 1 묶음 1(문단 2 문단 3) 아직 나누지 않은 대목(문단 4 문단 5)');
    // 두 줄이 들여 써지고, 묶음의 여닫는 줄과 임시 묶음의 여닫는 줄이 더해진다.
    expect(changedLines(xml(start), xml(one))).toEqual({ added: 6, removed: 2 });
    const two = make(one, 'section', ['라.', '마.']);
    expect(outline(two.doc)).toBe('문단 1 묶음 1(문단 2 문단 3) 묶음 2(문단 4 문단 5)');
    const three = make(two.doc, 'section', ['가.']).doc;
    // 앞에 끼워 넣으면 뒤의 번호만 밀리고 번호표는 그대로다
    expect(outline(three)).toBe('묶음 1(문단 1) 묶음 2(문단 2 문단 3) 묶음 3(문단 4 문단 5)');
    expect(xml(three)).toContain('<div xml:id="div1" n="2">');
    expect(xml(dissolve(two.doc, two.key))).toBe(xml(one));
  });
});

describe('주석과 어록', () => {
  it('견본 다: 본문과 풀이를 한 단위로', () => {
    let doc = load('다');
    const start = xml(doc);
    doc = make(doc, 'gloss', ['배우고 때에', '배운다']).doc;
    doc = make(doc, 'gloss', ['벗이 먼', '뜻을 같이']).doc;
    expect(outline(doc)).toBe('주석 단위 1(본문 구절 1 문단 2) 주석 단위 2(본문 구절 3 문단 4)');
    expect(xml(doc)).toContain('<quote xml:id="p1" n="1">【본문】');
    expect(usedTags(doc, ['quote'])).toEqual([]);
    for (const el of [...descendants(doc.root)].filter((e) =>
      getAttr(e, 'xml:id')?.startsWith('div'),
    ))
      doc = dissolve(doc, el.key);
    expect(xml(doc)).toBe(start);
  });

  it('견본 라: 조목 하나씩, 또는 한꺼번에. 어느 쪽이나 같다', () => {
    let one = load('라');
    const words = ['적는 것은', '잊은 것을', '남이 줄', '물음이 없는'];
    for (const w of words) one = make(one, 'saying', [w]).doc;
    const all = make(load('라'), 'saying', words, { each: true }).doc;
    expect(xml(one)).toBe(xml(all));
    expect(outline(all)).toBe([1, 2, 3, 4].map((n) => `조목 ${n}(문단 ${n})`).join(' '));
    expect(xml(all)).toContain('<div xml:id="div1" n="1" type="조목">');
    expect(genreInUse(all)).toBe('sayings');
    expect(genreInUse(load('라'))).toBeUndefined();
  });

  it('갈래가 섞인 글: 조목 안의 문답', () => {
    const start = open('제자가 묻기를\n제자: 배움은 무엇입니까?\n스승: 익힘이다.\n다음 조목.');
    const first = make(start, 'saying', ['묻기를', '배움은', '익힘']).doc;
    const { doc } = make(first, 'speech', ['배움은', '익힘'], { each: true });
    expect(outline(doc)).toBe(
      '조목 1(문단 1 발언 2:제자(문단 2) 발언 3:스승(문단 3)) 아직 나누지 않은 대목(문단 4)',
    );
    // 이미 나눈 발언들을 바깥에서 감싸도 된다
    const other = make(start, 'speech', ['배움은', '익힘'], { each: true }).doc;
    const outer = make(other, 'saying', ['묻기를', '배움은', '익힘']).doc;
    expect(outline(outer)).toBe(outline(doc));
  });
});

describe('바꾸기, 합치기, 거절', () => {
  it('묶음의 종류를 바꾸면 번호표가 그대로이고, 다른 종류로도 바꾼다', () => {
    const kinds: UnitKind[] = ['speech', 'section', 'gloss', 'saying'];
    for (const from of kinds)
      for (const to of kinds) {
        const made = make(load('다'), from, ['배우고 때에', '배운다'], { splitSpeaker: false });
        const r = changeUnit(made.doc, made.key, to);
        if (!r.ok) throw new Error(`${from} → ${to}`);
        expect(letters(r.doc)).toBe(letters(made.doc));
        if (from !== 'speech' && to !== 'speech') expect(xml(r.doc)).toContain('xml:id="div1"');
        lint.add(`${from} → ${to}`, [xml(r.doc)]);
      }
  });

  it('문단을 나누었다 합치면 제자리로 돌아오고, 가리키던 곳은 이어받은 쪽으로 돌아간다', () => {
    const start = open('하나다. 둘이다.\n셋이다.');
    const r = makeUnit(start, { kind: 'paragraph', ranges: [line(start, '둘이다', '둘이다.')] });
    if (!r.ok) throw new Error();
    expect(xml(r.doc)).toContain('<p xml:id="p1-1" n="1-1">둘이다.</p>');
    const pointing = parse(xml(r.doc).replace('id="p2"', 'id="p2" corresp="#p1-1"'));
    const joined = joinPrevious(pointing, line(pointing, '둘이다').unitKey);
    expect(xml(joined)).toContain('corresp="#p1"');
    expect(xml(joinPrevious(r.doc, r.key))).toBe(xml(start));
    lint.add('나누고 합치기', [r.doc, joined].map(xml));
  });

  it('앞 발언이나 앞 묶음에 이어 넣는다', () => {
    const start = open('갑: 하나.\n이어지는 말.\n갑: 또.');
    let doc = make(start, 'speech', ['하나']).doc;
    const next = line(doc, '이어지는').unitKey;
    expect(joinable(doc, next)?.how).toBe('into-speech');
    doc = joinPrevious(doc, next);
    expect(outline(doc)).toBe('발언 1:갑(문단 1 문단 2) 문단 3');
    const third = make(doc, 'speech', ['또.']);
    const merged = joinPrevious(third.doc, third.key);
    expect(outline(merged)).toBe('발언 1:갑(문단 1 문단 2 문단 3)');
    expect(letters(merged)).toBe(letters(start));
    const saying = make(start, 'saying', ['하나']).doc;
    const into = joinPrevious(saying, line(saying, '이어지는').unitKey);
    expect(outline(into)).toBe('조목 1(문단 1 문단 2) 아직 나누지 않은 대목(문단 3)');
    lint.add('이어 넣기', [doc, merged, saying, into].map(xml));
  });

  it('할 수 없는 일은 까닭을 알려 주고 문서를 건드리지 않는다', () => {
    const doc = make(load('가'), 'speech', ['너는 무엇을', '제가 직접']).doc;
    const ask = (d: XmlDocument, kind: UnitKind, ...w: string[]) =>
      makeUnit(d, { kind, ranges: w.map((x) => line(d, x)) });
    expect(ask(doc, 'title', '제가 직접')).toMatchObject({ refused: 'in-speech' });
    const saying = make(load('라'), 'saying', ['적는 것은']).doc;
    expect(ask(saying, 'saying', '적는 것은')).toMatchObject({ refused: 'already' });
    expect(ask(saying, 'speech', '적는 것은', '잊은 것을')).toMatchObject({
      refused: 'holds-division',
    });
    expect(makeUnit(doc, { kind: 'speech', ranges: [] })).toMatchObject({ refused: 'empty' });
  });
});

describe('두 단위에 걸친 5주차의 태그', () => {
  const tagged = (words: string, memo = '') => {
    const doc = open('갑: 가냐, 정말로? 을: 나다.');
    const at = line(doc, words, words);
    const r = addTag(doc, { ...at, element: 'seg', type: '물음', memo });
    if (!r.ok) throw new Error();
    return r.doc;
  };
  it('나눌 자리에 걸친 태그를 알려 주고, 네 가지 답이 모두 유효하며 글자가 그대로다', () => {
    const doc = tagged('정말로? 을: 나다', '메모');
    const ranges = [line(doc, '갑', '갑: 가냐, 정말로?')];
    const r = makeUnit(doc, { kind: 'speech', ranges });
    if (r.ok || !('crossing' in r)) throw new Error('묻지 않음');
    expect(r.crossing).toMatchObject({ front: '정말로?', back: '을: 나다' });
    const results = CROSSING_ANSWERS.map((a) => {
      const ready = resolveCrossing(doc, r.crossing, a);
      const next = makeUnit(ready, { kind: 'speech', ranges });
      if (!next.ok) throw new Error(a);
      lint.add(`걸친 태그 ${a}`, [xml(ready), xml(next.doc)]);
      return xml(next.doc);
    });
    expect(results[0]).toContain(
      '<seg xml:id="m1" type="물음">정말로?</seg><note type="메모" target="#m1">메모</note> </p>',
    );
    expect(results[0]).toContain('<seg type="물음">을: 나다</seg>.');
    expect(results[1]?.match(/<seg/g)).toHaveLength(1);
    expect(results[2]).toContain('<seg xml:id="m1" type="물음">을: 나다</seg><note');
    expect(results[3]).not.toContain('<seg');
  });

  it('화자 이름과 말에 걸친 태그도, 조각 안의 자리도 처음 문서의 자리로 묻는다', () => {
    const doc = tagged('을: 나다');
    const ranges = [line(doc, '을', '을: 나다.')];
    const r = makeUnit(doc, { kind: 'speech', ranges });
    if (r.ok || !('crossing' in r)) throw new Error('묻지 않음');
    expect(r.crossing.unitKey).toBe(ranges[0]!.unitKey);
    const next = makeUnit(resolveCrossing(doc, r.crossing, 'back'), { kind: 'speech', ranges });
    if (!next.ok) throw new Error();
    expect(xml(next.doc)).toContain('<speaker>을: </speaker>');
    expect(xml(next.doc)).toContain('<seg type="물음">나다</seg>.');
    lint.add('화자에 걸친 태그', [xml(next.doc)]);
  });
});

describe('무작위 걷기', () => {
  it('어떤 차례로 만들고 풀고 합쳐도 늘 유효하고 글자가 그대로다', async () => {
    let seed = 7;
    const random = (n: number) => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
    const text = ['가', '나', '다', '라'].map((n) => sample(`구조견본_${n}.txt`)).join('');
    const kinds: UnitKind[] = [
      'speech',
      'section',
      'title',
      'gloss',
      'saying',
      'footnote',
      'quote',
      'paragraph',
    ];
    // 뼈대의 묶음이 있는 문서와, body 바로 아래에 문단이 놓인 문서
    const starts = [open(text), parse(xml(open(text)).replace(/<\/?div>/g, ''))];
    const docs = new Set<string>();
    let done = 0;
    for (let round = 0; round < 60; round++) {
      const start = starts[round % 2]!;
      let doc = start;
      for (let step = 0; step < 14; step++) {
        const units = unitsOf(doc);
        const at = random(units.length);
        const some = units.slice(at, at + 1 + random(4));
        const everything = [...descendants(textElement(doc)!)].filter((e) => !isWhole(doc, e));
        const target = everything[random(everything.length)]!;
        const roll = random(10);
        let next = doc;
        if (roll < 6) {
          const partial = random(4) === 0;
          const r = makeUnit(doc, {
            kind: kinds[random(kinds.length)]!,
            each: random(2) === 0,
            titled: random(2) === 0,
            level: random(2) ? 'beside' : 'inside',
            ranges: some.map((u) => ({
              unitKey: u.el.key,
              start: partial ? random(u.text.length) : 0,
              end: u.text.length,
            })),
          });
          if (r.ok) next = r.doc;
        } else if (roll < 8) next = dissolve(doc, target.key);
        else if (roll < 9) next = joinPrevious(doc, target.key);
        else {
          const r = changeUnit(doc, target.key, kinds[random(kinds.length)]!);
          if (r.ok) next = r.doc;
        }
        if (next === doc) continue;
        done++;
        expect(letters(next)).toBe(letters(start));
        const saved = xml(next);
        expect(xml(parse(saved))).toBe(saved);
        docs.add(saved);
        doc = next;
      }
    }
    expect(done).toBeGreaterThan(400);
    lint.add('무작위', [...docs]);
    for (const d of [...docs].slice(-12)) expect((await validateTei(d)).errors).toEqual([]);
  });
});

describe('xmllint와 공식 tei_all.rng', () => {
  it('위의 테스트가 만든 모든 문서가 기대한 대로다', () => {
    expect(lint.size).toBeGreaterThanOrEqual(500);
    expect(lint.run()).toEqual([]);
  });
});
