import { isBlockContainer } from '../xml/blocks.ts';
import {
  childElement,
  descendants,
  getAttr,
  isElement,
  type XmlDocument,
  type XmlElement,
  type XmlNode,
} from '../xml/tree.ts';

export const TEI_NS = 'http://www.tei-c.org/ns/1.0';

/** 각주 줄을 옮겨 담은 note. 메모(type="메모")와 달리 본문의 한 덩이로 보인다. */
export const isFootnote = (node: XmlNode): boolean =>
  isElement(node, 'note') && getAttr(node, 'type') === '각주';

/** 읽는 화면의 한 덩이: 줄로 나누는 요소 바로 아래에 놓인 문단·제목·(잘못 놓인) 구간, 그리고 각주. */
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

/** 덩이의 글. 각주도 스스로가 덩이일 때는 그 안의 글을 센다. */
export const unitText = (el: XmlElement): string => el.children.map(plainText).join('');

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
      else {
        units.push({ el: child, n: getAttr(child, 'n'), text: unitText(child) });
        for (const el of descendants(child))
          if (el !== child && isFootnote(el))
            units.push({ el, n: getAttr(el, 'n'), text: unitText(el) });
      }
    }
  };
  const start = textElement(doc);
  if (start) visit(start);
  return units;
}

/** key를 품은 가장 안쪽 덩이. */
export function unitContaining(doc: XmlDocument, key: number): Unit | undefined {
  const has = (el: XmlElement): boolean =>
    el.key === key || el.children.some((c) => c.key === key || (isElement(c) && has(c)));
  return unitsOf(doc).findLast((u) => has(u.el));
}
