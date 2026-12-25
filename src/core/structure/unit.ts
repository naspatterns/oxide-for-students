/** 화면에서 고른 것이 구조 단위인가, 그 안의 줄은 무엇인가. */
import { isInlineTag } from '../tei/elements.ts';
import { isFootnote, textElement, unitsOf } from '../tei/units.ts';
import { isBlockContainer, isRest } from '../xml/blocks.ts';
import { findElement, type XmlDocument, type XmlElement } from '../xml/tree.ts';
import { isWhole } from './blocks.ts';
import type { Selected } from './structure.ts';

const CONTAINERS = ['text', 'body', 'front', 'back', 'group'];

/** 문단, 제목, 발언, 묶음, 각주처럼 구조를 이루는 것. 구절에 붙인 태그와 글 전체는 아니다. */
export function structuralUnit(doc: XmlDocument, key: number | undefined): XmlElement | undefined {
  const text = textElement(doc);
  const el = text && key !== undefined ? findElement(text, key) : undefined;
  if (!el || CONTAINERS.includes(el.name) || isRest(el) || isWhole(doc, el)) return undefined;
  if (isFootnote(el) || (isBlockContainer(el) && el.children.length > 0)) return el;
  const block = unitsOf(doc).some((u) => u.el.key === key);
  return block && (el.name === 'quote' || !isInlineTag(el.name)) ? el : undefined;
}

/** 이 단위에 든 줄들을 온전히 고른 것과 같다. */
export const linesOf = (doc: XmlDocument, el: XmlElement): Selected[] =>
  unitsOf(doc)
    .filter((u) => u.el.key === el.key || (!isFootnote(u.el) && findElement(el, u.el.key)))
    .map((u) => ({ unitKey: u.el.key, start: 0, end: u.text.length }));
