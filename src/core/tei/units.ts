import { isBlockContainer } from '../xml/blocks.ts';
import {
  childElement,
  getAttr,
  isElement,
  type XmlDocument,
  type XmlElement,
  type XmlNode,
} from '../xml/tree.ts';

export const TEI_NS = 'http://www.tei-c.org/ns/1.0';

/** 읽는 화면의 한 덩이: 줄로 나누는 요소 바로 아래에 놓인 문단·제목·(잘못 놓인) 구간. */
export interface Unit {
  readonly el: XmlElement;
  readonly n: string | undefined;
  /** 본문의 글자(note의 말은 뺀다). */
  readonly text: string;
}

/** 본문의 글자. note에 적은 말은 본문이 아니므로 세지 않는다. */
export function plainText(node: XmlNode): string {
  if (node.kind === 'text') return node.text;
  if (node.kind !== 'element' || node.name === 'note') return '';
  return node.children.map(plainText).join('');
}

export function fullText(node: XmlNode): string {
  if (node.kind === 'text') return node.text;
  return node.kind === 'element' ? node.children.map(fullText).join('') : '';
}

export const textElement = (doc: XmlDocument): XmlElement | undefined =>
  childElement(doc.root, 'text');

export function unitsOf(doc: XmlDocument): Unit[] {
  const units: Unit[] = [];
  const visit = (el: XmlElement) => {
    for (const child of el.children) {
      if (!isElement(child)) continue;
      if (isBlockContainer(child) && child.children.length > 0) visit(child);
      else units.push({ el: child, n: getAttr(child, 'n'), text: plainText(child) });
    }
  };
  const start = textElement(doc);
  if (start) visit(start);
  return units;
}

/** key를 품은 덩이. */
export function unitContaining(doc: XmlDocument, key: number): Unit | undefined {
  const has = (el: XmlElement): boolean =>
    el.key === key || el.children.some((c) => c.key === key || (isElement(c) && has(c)));
  return unitsOf(doc).find((u) => has(u.el));
}
