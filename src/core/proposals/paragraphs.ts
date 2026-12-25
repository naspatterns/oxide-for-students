/** 요청문의 [본문]에 번호를 붙여 싣는 문단들. 답과 기록의 "문단 번호"가 이것이다. */
import { sectionsOrWhole, type Section } from '../sections/sections.ts';
import { unitAround } from '../schema-table/marks.ts';
import { nameOf } from '../structure/outline.ts';
import { peopleOf } from '../structure/people.ts';
import { isFootnote, unitsOf, type Unit } from '../tei/units.ts';
import type { XmlDocument } from '../xml/tree.ts';
import { lineId } from '../records/records.ts';

export interface Paragraph {
  readonly number: string;
  readonly id: string;
  readonly line: Unit;
  readonly speaker: string;
}

/** 화자 이름의 줄과 제목은 번호를 받지 않는다. 각주는 "각주 1"로 부른다. */
export function paragraphsOf(doc: XmlDocument, section: Pick<Section, 'lines'>): Paragraph[] {
  const people = peopleOf(doc);
  const order = new Map(unitsOf(doc).map((u, i) => [u.el.key, i]));
  const lines = section.lines.filter((u) => !['speaker', 'head'].includes(u.el.name));
  const body = lines.filter((u) => !isFootnote(u.el)).map((u) => u.n ?? '');
  // 화면의 번호로 하나하나를 가릴 수 있으면 그대로 쓰고, 아니면 차례로 새로 매긴다.
  const usable = body.every((n) => /\d/.test(n)) && new Set(body).size === body.length;
  let count = 0;
  let notes = 0;
  return lines.map((line) => {
    const note = isFootnote(line.el);
    const at = note ? ++notes : ++count;
    const unit = unitAround(doc, line.el.key);
    return {
      number: note ? `각주 ${at}` : usable ? (line.n ?? '') : String(at),
      id: lineId(line.el, order.get(line.el.key) ?? 0),
      line,
      speaker: unit?.name === 'sp' ? (nameOf(unit, people).detail ?? '') : '',
    };
  });
}

/** 이름으로 구획을 찾아 그 문단들을. 구획이 없어졌으면 글 전체에서 찾는다. */
export const paragraphsNamed = (doc: XmlDocument, name: string): Paragraph[] =>
  paragraphsOf(doc, sectionsOrWhole(doc).find((s) => s.name === name) ?? { lines: unitsOf(doc) });
