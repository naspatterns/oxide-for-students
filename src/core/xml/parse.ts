import { isBlockContainer } from './blocks.ts';
import {
  comment,
  element,
  pi,
  text,
  withChildren,
  type XmlComment,
  type XmlDocument,
  type XmlElement,
  type XmlNode,
  type XmlPi,
} from './tree.ts';

/** 문법에 맞지 않으면 null. 어디가 왜 틀렸는지는 검증기가 말해 준다. */
export function parseXml(source: string): XmlDocument | null {
  const dom = new DOMParser().parseFromString(source.replace(/^\uFEFF/, ''), 'application/xml');
  if (dom.getElementsByTagName('parsererror').length > 0) return null;

  const prolog: (XmlComment | XmlPi)[] = [];
  const epilog: (XmlComment | XmlPi)[] = [];
  let root: XmlElement | null = null;
  for (const node of dom.childNodes) {
    const converted = convert(node);
    if (!converted || converted.kind === 'text') continue;
    if (converted.kind === 'element') root = dropBlockSpace(converted);
    else (root ? epilog : prolog).push(converted);
  }
  return root ? { prolog, root, epilog } : null;
}

function convert(node: Node): XmlNode | null {
  switch (node.nodeType) {
    case 3:
    case 4:
      return text(node.nodeValue ?? '');
    case 7:
      return pi(node.nodeName, node.nodeValue ?? '');
    case 8:
      return comment(node.nodeValue ?? '');
    case 1: {
      const el = node as Element;
      const children: XmlNode[] = [];
      for (const child of el.childNodes) {
        const converted = convert(child);
        const last = children.at(-1);
        if (!converted) continue;
        if (converted.kind === 'text' && last?.kind === 'text') {
          children[children.length - 1] = text(last.text + converted.text);
        } else children.push(converted);
      }
      const attrs = [...el.attributes].map((a) => ({ name: a.name, value: a.value }));
      return element(el.nodeName, attrs, children);
    }
    default:
      return null;
  }
}

/**
 * 요소만 담는 요소 안의 들여쓰기는 저장할 때 다시 만들어지므로 뺀다.
 * 글이 섞인 요소를 만나면 거기서 멈춘다: 그 안쪽의 빈칸은 본문이다.
 */
function dropBlockSpace(el: XmlElement): XmlElement {
  if (!isBlockContainer(el)) return el;
  return withChildren(
    el,
    el.children
      .filter((c) => c.kind !== 'text')
      .map((c) => (c.kind === 'element' ? dropBlockSpace(c) : c)),
  );
}
