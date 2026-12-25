/** 11주차의 검토를 마친 "맹자와 순자": 표시 아홉 건. 12주차의 테스트가 여기서 시작한다. */
import { markSpan } from '../../src/core/schema-table/marks.ts';
import { unitsOf } from '../../src/core/tei/units.ts';
import type { XmlDocument } from '../../src/core/xml/tree.ts';
import { parse, sample } from './index.ts';

export function mark(doc: XmlDocument, n: number, words: string, element: string, more = {}) {
  const u = unitsOf(doc)[n - 1]!;
  const start = u.text.indexOf(words);
  if (start < 0) throw new Error(words);
  const type = element === 'seg' ? '주장' : undefined;
  const at = { unitKey: u.el.key, start, end: start + words.length };
  const r = markSpan(doc, { element, type, ...at, ...more });
  if (!r.ok) throw new Error(r.reason);
  return r.doc;
}

export function marked(): XmlDocument {
  let doc = parse(sample('연습_맹자순자.xml'));
  doc = mark(doc, 1, '맹자', 'persName');
  doc = mark(doc, 2, '순자', 'persName');
  doc = mark(doc, 2, '『순자』의 「성악」 편', 'title');
  doc = mark(doc, 2, '사람의 본성은 악하고, 선한 것은 꾸밈이다', 'quote');
  doc = mark(doc, 3, '어떤 이', 'persName', { cert: 'low' });
  doc = mark(doc, 3, '맹자', 'persName');
  doc = mark(doc, 3, '순자', 'persName');
  doc = mark(doc, 3, '나는 이 풀이가 두 선생의 다툼을 너무 쉽게 덮는다고 생각한다', 'seg');
  return mark(doc, 3, '두 선생', 'persName');
}
