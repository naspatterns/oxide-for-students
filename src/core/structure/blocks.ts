/** 묶음과 덩이의 나무를 다루는 바탕. 묶음 뒤에 남은 문단은 언제나 임시 묶음에 담아 문서를 유효하게 둔다. */
import { plainText } from '../tei/units.ts';
import { isBlockContainer, isRest, REST } from '../xml/blocks.ts';
import {
  childElement,
  element,
  getAttr,
  isElement,
  mergeText,
  pathTo,
  text,
  updateElement,
  withChildren,
  withRoot,
  type Named,
  type XmlDocument,
  type XmlElement,
  type XmlNode,
} from '../xml/tree.ts';

export const isDivision = (node: XmlNode | undefined): node is Named<`div${string}`> =>
  isElement(node) && /^div[1-7]?$/.test(node.name);

/** 묶음의 끝에 놓이는 것들. 임시 묶음에 담지 않는다. */
const CLOSING = new Set(['closer', 'trailer', 'signed', 'postscript', 'byline', 'dateline']);
/** 어디에나 놓일 수 있는 것들. */
const isMark = (node: XmlNode): boolean =>
  !isElement(node) || ['pb', 'lb', 'cb', 'gb', 'milestone', 'anchor'].includes(node.name);

/** 임시 묶음을 걷어 낸 자식들. */
export const flat = (children: readonly XmlNode[]): XmlNode[] =>
  children.flatMap((c) => (isRest(c) ? flat(c.children) : [c]));

/** 첫 묶음 뒤에 놓인 문단들을 임시 묶음에 담는다. TEI에서는 묶음 뒤에 묶음만 올 수 있다. */
export function settle(children: readonly XmlNode[]): XmlNode[] {
  const out: XmlNode[] = [];
  let run: XmlNode[] = [];
  let divided = false;
  const close = () => {
    if (run.length > 0) out.push(element('div', { type: REST }, run));
    run = [];
  };
  for (const node of children) {
    if (isDivision(node)) {
      close();
      divided = true;
      out.push(node);
    } else if (!divided || (isElement(node) && CLOSING.has(node.name))) {
      close();
      out.push(node);
    } else if (run.length === 0 && isMark(node)) out.push(node);
    else run.push(node);
  }
  close();
  return out;
}

const ancestors = (doc: XmlDocument, key: number): XmlElement[] =>
  pathTo(doc.root, key)
    .slice(0, -1)
    .filter((n) => isElement(n));

/** 이 마디를 담은 묶음들(바깥부터). 발언과 임시 묶음은 뺀다. */
export const boxesOf = (doc: XmlDocument, key: number): XmlElement[] =>
  ancestors(doc, key).filter(
    (el) => isBlockContainer(el) && el.name !== 'sp' && !isRest(el) && el.name !== 'TEI',
  );
/** 이 마디를 바로 담은 묶음이나 발언. */
export const holderOf = (doc: XmlDocument, key: number): XmlElement | undefined =>
  ancestors(doc, key).findLast((el) => isBlockContainer(el) && !isRest(el));

/** 묶음의 자식을 고치고, 남은 문단의 자리를 다시 정돈한다. */
export const editBox = (
  doc: XmlDocument,
  key: number,
  fn: (children: XmlNode[]) => readonly XmlNode[],
): XmlDocument =>
  withRoot(
    doc,
    updateElement(doc.root, key, (el) => {
      const next = fn(flat(el.children));
      return withChildren(el, el.name === 'sp' ? next : settle(next));
    }),
  );

/** 새 문서의 뼈대에 있는, 글 전체를 담은 묶음. 학생이 만든 단위가 아니다. */
export function isWhole(doc: XmlDocument, el: XmlElement): boolean {
  if (!isElement(el, 'div') || getAttr(el, 'type') || getAttr(el, 'xml:id')) return false;
  const body = childElement(childElement(doc.root, 'text'), 'body');
  const inside = body?.children.filter((c) => isElement(c)) ?? [];
  return inside.length === 1 && inside[0]?.key === el.key;
}

export const rename = (el: XmlElement, name: string): XmlElement => ({ ...el, name });

/** 발언 하나를 처음의 문단들로 되돌린다. 따로 나눈 화자 이름은 첫 문단의 앞에 다시 붙는다. */
function speechParts(sp: XmlElement): XmlNode[] {
  const speaker = childElement(sp, 'speaker');
  const rest = sp.children.filter((c) => c !== speaker);
  if (!speaker) return rest;
  const first = rest.find((c) => isElement(c));
  // 제 번호표가 있는 speaker는 본래 한 줄이었다.
  if (getAttr(speaker, 'xml:id') || !isElement(first, 'p')) return [rename(speaker, 'p'), ...rest];
  return rest.map((c) =>
    c === first ? withChildren(first, joinText(speaker.children, first.children)) : c,
  );
}

/** 단위를 푼다: 제목과 본문 구절은 문단으로 돌아간다. */
export const explode = (el: XmlElement): XmlNode[] =>
  (el.name === 'sp' ? speechParts(el) : flat(el.children)).map((c) =>
    isElement(c, 'head') || isElement(c, 'quote') ? rename(c, 'p') : c,
  );

/** 이어 붙이는 곳에 빈칸이 없으면 하나 넣는다. */
export function joinText(left: readonly XmlNode[], right: readonly XmlNode[]): XmlNode[] {
  const a = left.map(plainText).join('');
  const b = right.map(plainText).join('');
  const space = a !== '' && b !== '' && !/\s$/.test(a) && !/^\s/.test(b);
  return mergeText([...left, ...(space ? [text(' ')] : []), ...right]);
}
