import { describe, expect, it } from 'vitest';
import {
  applyMarks,
  fromAnnotations,
  sharedMarks,
  toAnnotations,
  type SharedMark,
} from '../src/core/review/annotations.ts';
import {
  linesOf,
  looksLikeBundle,
  makeRequest,
  makeResponse,
  openRequest,
  readBundle,
  targetUnit,
  withIds,
  writeBundle,
  type Bundle,
} from '../src/core/review/bundle.ts';
import { compareMarks } from '../src/core/review/compare.ts';
import { readTable } from '../src/core/schema-table/csv.ts';
import {
  markSpan,
  marksOf,
  setAttribute,
  setUnitValue,
  unitList,
  type SpanRequest,
} from '../src/core/schema-table/marks.ts';
import { parseBaseText } from '../src/core/base/baseText.ts';
import { EMPTY_HEADER } from '../src/core/tei/header.ts';
import { createSkeleton } from '../src/core/tei/skeleton.ts';
import { fullText, textElement, unitsOf } from '../src/core/tei/units.ts';
import { validateTei } from '../src/core/validation/validate.ts';
import { serialize } from '../src/core/xml/serialize.ts';
import type { XmlDocument } from '../src/core/xml/tree.ts';
import { dialogue, parse, sample, XmllintQueue } from './helpers/index.ts';

const lint = new XmllintQueue();
const xml = (doc: XmlDocument) => serialize(doc).text;
const csv = sample('스키마표_견본.csv');
const read = readTable(csv);
if (!read.ok) throw new Error();
const table = read.table;

const mark = (doc: XmlDocument, words: string, more: Partial<SpanRequest> = {}): XmlDocument => {
  const line = unitsOf(doc).find((u) => u.text.includes(words));
  if (!line) throw new Error(words);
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
  return r.doc;
};
const key = (doc: XmlDocument, i: number) => unitList(doc)[i]!.key;

/** 부탁하는 이의 문서: 셋째 발언과 앞뒤에 표시가 있다. */
function mine(): XmlDocument {
  let doc = dialogue();
  doc = setUnitValue(doc, key(doc, 0), undefined, { type: '질문' });
  doc = setUnitValue(doc, key(doc, 2), undefined, { type: '질문' });
  doc = setAttribute(doc, key(doc, 2), 'corresp', '#sp2');
  doc = mark(doc, '직접 본 것은', { subtype: '일반화' });
  return mark(doc, '어제 본 것을', { subtype: '되물음', cert: 'low', memo: '나의 망설임' });
}
const request = (doc: XmlDocument, i = 2) =>
  makeRequest(doc, {
    key: key(doc, i),
    schemaTable: csv,
    guide: { name: '규칙서_1판.md', text: '# 규칙서 1판\n되물음: 상대의 말을 되돌려 묻는 구절' },
    from: '가람',
    id: '꾸러미-1',
    now: '2027-04-15T01:00:00.000Z',
  })!;

describe('검토 꾸러미 만들기', () => {
  it('내 표시는 흔적도 없이 빠지고, 구조와 글자는 그대로이며, 혼자서도 유효한 TEI다', async () => {
    const doc = mine();
    const before = xml(doc);
    const { bundle, mine: kept } = request(doc);
    expect(xml(doc)).toBe(before);
    const text = writeBundle(bundle);
    for (const trace of [
      '되물음"',
      '일반화"',
      '나의 망설임',
      'cert',
      'corresp',
      'ana=',
      '<seg',
      'taxonomy',
    ])
      expect(bundle.tei).not.toContain(trace);
    expect(text).not.toContain('나의 망설임');
    expect(text).not.toContain('annotations');
    // 표시의 수나 자리를 짐작하게 하는 번호(m1, m2)도 없다
    expect(bundle.tei).not.toMatch(/xml:id="m\d/);
    expect(bundle.units.map((u) => [u.label, u.role])).toEqual([
      ['발언 1 스승', 'context'],
      ['발언 2 제자', 'context'],
      ['발언 3 스승', 'target'],
      ['발언 4 제자', 'context'],
    ]);
    expect(kept).toHaveLength(3);
    // 표시가 하나도 없던 문서로 만든 것과 한 글자도 다르지 않다
    expect(text).toBe(writeBundle(request(dialogue()).bundle));
    lint.add('꾸러미의 TEI', [bundle.tei!]);
    expect((await validateTei(bundle.tei!)).warnings).toEqual([]);
  });

  it('첫 단위와 마지막 단위, 묶지 않은 문단도 검토받을 수 있다', () => {
    for (let i = 0; i < 5; i++) {
      const { bundle } = request(dialogue(), i);
      expect(targetUnit(bundle)?.label).toMatch(`발언 ${i + 1}`);
      expect(readBundle(writeBundle(bundle)).ok).toBe(true);
      lint.add(`대목 ${i + 1}`, [bundle.tei!]);
    }
  });

  it('구조를 나누지 않은 글에서는 문단 하나를 부탁한다. 번호표가 없는 파일도 된다', () => {
    const paper = createSkeleton(parseBaseText(sample('구조견본_나.txt')), EMPTY_HEADER);
    const bare = parse(xml(paper).replaceAll(/ xml:id="[^"]*"/g, ''));
    for (const doc of [paper, bare]) {
      const { bundle } = request(doc, 1);
      expect(readBundle(writeBundle(bundle)).ok).toBe(true);
      expect(targetUnit(bundle)?.label).toMatch(/^문단/);
      lint.add('문단 하나', [bundle.tei!]);
    }
  });

  it('쓰고 읽으면 같다. 다른 파일과 깨진 파일은 까닭을 말한다', () => {
    const { bundle } = request(mine());
    const text = writeBundle(bundle);
    expect(looksLikeBundle(text)).toBe(true);
    expect(looksLikeBundle('{"@context":"http://www.w3.org/ns/anno.jsonld"}')).toBe(false);
    expect(readBundle(text)).toEqual({ ok: true, bundle });
    const message = (t: string) => {
      const r = readBundle(t);
      return r.ok ? '' : r.message;
    };
    expect(message(text.slice(0, 400))).toContain('온전하지');
    expect(message('[]')).toContain('아닌 파일');
    expect(message(text.replace('"version": 1', '"version": 3'))).toContain('새로운 판');
    expect(message(text.replace('어제 본', '그제 본'))).toContain('빠져');
    expect(message(JSON.stringify({ ...bundle, units: [] }))).toContain('빠져');
    expect(message(JSON.stringify({ ...bundle, tei: '<TEI' }))).toContain('빠져');
  });
});

describe('돌려주기와 견주기', () => {
  /** 짝이 꾸러미에 표시하고 돌려준 것. */
  function answer(bundle: Bundle, work: (doc: XmlDocument) => XmlDocument): Bundle {
    const opened = readBundle(writeBundle(bundle));
    if (!opened.ok) throw new Error(opened.message);
    const done = work(openRequest(opened.bundle)!);
    lint.add('짝의 문서', [xml(done)]);
    const back = readBundle(
      writeBundle(makeResponse(opened.bundle, done, '나래', '2027-04-15T01:05:00.000Z')),
    );
    if (!back.ok) throw new Error(back.message);
    return back.bundle;
  }
  const marks = (list: readonly unknown[], b: Bundle) => {
    const r = fromAnnotations(list, linesOf(b.units));
    expect(r.skipped).toBe(0);
    return r.marks;
  };

  it('두 사람의 표시가 파일을 거쳐 만난다', () => {
    const { bundle, mine: kept } = request(mine());
    const back = answer(bundle, (start) => {
      let doc = setUnitValue(start, key(start, 2), undefined, { type: '질문' });
      doc = setAttribute(doc, key(doc, 2), 'corresp', '#sp1');
      doc = mark(doc, '어제 본 것을 오늘도', { subtype: '되물음' });
      return mark(doc, '하겠느냐?', { subtype: '반례' });
    });
    expect([back.kind, back.id, back.from]).toEqual(['response', '꾸러미-1', '나래']);
    expect(back.tei).toBeUndefined();
    const c = compareMarks(marks(kept, bundle), marks(back.annotations!, back), table);
    expect(c.pairs.map((p) => p.kind)).toEqual([
      'same',
      'other-target',
      'near-range',
      'only-theirs',
    ]);
    expect([c.same, c.near, c.differ]).toEqual([1, 1, 2]);
  });

  it('돌려받은 표시를 빈 대목에 다시 붙이면 같은 표시가 된다', () => {
    const { bundle, mine: kept } = request(mine());
    const list = marks(kept, bundle);
    const shown = applyMarks(openRequest(bundle)!, list).doc;
    expect(sharedMarks(shown, ['sp3'])).toEqual(list);
    expect(fullText(textElement(shown)!)).toContain('어제 본 것을');
    lint.add('다시 붙인 표시', [xml(shown)]);
  });

  it('보낸 뒤에 내 문서에서 표시를 고쳐도 번호표가 이어져 지금의 표시로 견줄 수 있다', () => {
    const doc = mine();
    const { bundle } = request(doc);
    const later = withIds(mark(doc, '오늘도', { subtype: '요약' }));
    const now = sharedMarks(later, [targetUnit(bundle)!.id]);
    expect(now).toHaveLength(4);
    expect(marks(toAnnotations(now, linesOf(bundle.units), '', ''), bundle)).toEqual(now);
  });

  it('엇갈리는 자리와 본문에 맞지 않는 자리는 조용히 틀리지 않는다', () => {
    const { bundle, mine: kept } = request(mine());
    const [, , a] = kept as { target: { selector: { exact?: string }[] } }[];
    const wrong = structuredClone(a)!;
    wrong.target.selector[1]!.exact = '다른 글';
    expect(fromAnnotations([wrong, null, 3, {}], linesOf(bundle.units))).toMatchObject({
      marks: [],
    });
    expect(fromAnnotations([wrong], linesOf(bundle.units)).skipped).toBe(1);
  });
});

describe('일치의 뜻', () => {
  const text = '가, “나다라” 마바사아';
  const seg = (words: string, more: Partial<SharedMark> = {}): SharedMark => {
    const start = Array.from(text.slice(0, text.indexOf(words))).length;
    return {
      source: 'p1',
      range: { start, end: start + Array.from(words).length },
      quote: words,
      element: 'seg',
      kind: 'values',
      type: '받는방식',
      ...more,
    };
  };
  const kinds = (a: SharedMark[], b: SharedMark[]) =>
    compareMarks(a, b, table).pairs.map((p) => p.kind);

  it('앞뒤의 빈칸과 문장부호는 자리의 차이로 보지 않는다. 확신과 메모도 견주지 않는다', () => {
    expect(kinds([seg('“나다라” ', { cert: 'low' })], [seg('나다라', { memo: '글' })])).toEqual([
      'same',
    ]);
  });
  it('거의 일치: 겹치지만 처음이나 끝이 다르거나, 세부 분류만 다르다', () => {
    expect(kinds([seg('나다라')], [seg('다라” 마바')])).toEqual(['near-range']);
    expect(kinds([seg('나다라', { subtype: '반례' })], [seg('나다라')])).toEqual(['near-subtype']);
  });
  it('다르게 봄: 같은 자리에 다른 범주. 한 글자 겹친 것은 서로 다른 구절이다', () => {
    const term = { element: 'term', type: '자유' };
    expect(kinds([seg('나다라')], [seg('나다라', term)])).toEqual(['other-category']);
    expect(kinds([seg('나다라')], [seg('라” 마바사아', term)])).toEqual([
      'only-mine',
      'only-theirs',
    ]);
    expect(kinds([seg('나다라')], [])).toEqual(['only-mine']);
  });
  it('한 표시는 한 번만 짝을 맺고, 가장 잘 맞는 것과 맺는다', () => {
    const c = compareMarks(
      [seg('나다라'), seg('마바사아')],
      [seg('나다라” 마'), seg('나다라')],
      table,
    );
    expect(c.pairs).toEqual([
      { kind: 'same', mine: 0, theirs: 1 },
      { kind: 'near-range', mine: 1, theirs: 0 },
    ]);
  });
  it('발언 전체: 종류와 겨냥은 따로 센다', () => {
    const unit = (more: Partial<SharedMark>): SharedMark => ({
      source: 'sp3',
      quote: '',
      element: 'sp',
      kind: 'values',
      ...more,
    });
    expect(
      kinds(
        [unit({ type: '질문' }), unit({ kind: 'pointer', target: 'sp2' })],
        [unit({ type: '진술' }), unit({ kind: 'pointer', target: 'sp2' })],
      ).sort(),
    ).toEqual(['other-category', 'same']);
  });
});

describe('xmllint와 공식 tei_all.rng', () => {
  it('꾸러미와 짝의 문서가 모두 유효하다', () => {
    expect(marksOf(mine())).toHaveLength(5);
    expect(lint.size).toBeGreaterThanOrEqual(7);
    expect(lint.run()).toEqual([]);
  });
});
