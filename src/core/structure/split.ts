/** 덩이를 나누는 자리와, 그 자리를 가로지르는 태그. 자리는 덩이 본문의 UTF-16 순번이다. */
import { memoOf, removeTag } from '../tei/tagging.ts';
import { plainText } from '../tei/units.ts';
import {
  element,
  findElement,
  isElement,
  mergeText,
  replaceNode,
  text,
  withChildren,
  withRoot,
  type XmlDocument,
  type XmlElement,
  type XmlNode,
} from '../xml/tree.ts';

/** 5주차에 붙인 태그가 나눌 자리에 걸쳐 있다. */
export interface Crossing {
  readonly unitKey: number;
  readonly offset: number;
  readonly tag: XmlElement;
  readonly front: string;
  readonly back: string;
}
export type CrossingAnswer = 'split' | 'front' | 'back' | 'remove';
export const CROSSING_ANSWERS: readonly CrossingAnswer[] = ['split', 'front', 'back', 'remove'];

/** offset을 가로지르는 가장 안쪽 요소. */
function innermost(
  children: readonly XmlNode[],
  offset: number,
): { el: XmlElement; local: number } | undefined {
  let pos = 0;
  for (const child of children) {
    const to = pos + plainText(child).length;
    if (isElement(child) && pos < offset && offset < to) {
      return innermost(child.children, offset - pos) ?? { el: child, local: offset - pos };
    }
    pos = to;
  }
  return undefined;
}

export function crossingAt(unit: XmlElement, offset: number): Crossing | undefined {
  const found = innermost(unit.children, offset);
  if (!found) return undefined;
  const words = plainText(found.el);
  return {
    unitKey: unit.key,
    offset,
    tag: found.el,
    front: words.slice(0, found.local).trim(),
    back: words.slice(found.local).trim(),
  };
}

/** 가로지르는 태그가 없을 때만 부른다. 너비 없는 것(메모, 각주)은 앞말에 딸려 간다. */
export function cut(
  children: readonly XmlNode[],
  offset: number,
): { left: XmlNode[]; right: XmlNode[] } {
  const left: XmlNode[] = [];
  const right: XmlNode[] = [];
  let pos = 0;
  for (const child of children) {
    const to = pos + plainText(child).length;
    if (to <= offset) left.push(child);
    else if (pos >= offset || child.kind !== 'text') right.push(child);
    else {
      left.push({ ...child, text: child.text.slice(0, offset - pos) });
      right.push(text(child.text.slice(offset - pos)));
    }
    pos = to;
  }
  return { left, right };
}

/** 태그 끝에 남은 빈칸을 태그 밖으로 뺀다. */
function withoutTail(children: readonly XmlNode[]): { inside: XmlNode[]; tail: XmlNode[] } {
  const last = children.at(-1);
  const space = last?.kind === 'text' ? (/\s+$/.exec(last.text)?.[0] ?? '') : '';
  if (last?.kind !== 'text' || space === '') return { inside: [...children], tail: [] };
  const kept = { ...last, text: last.text.slice(0, last.text.length - space.length) };
  return { inside: mergeText([...children.slice(0, -1), kept]), tail: [text(space)] };
}

/** 학생의 답대로 태그를 정리한다. 본문의 글자는 바뀌지 않으므로 같은 자리에서 이어서 나눌 수 있다. */
export function resolveCrossing(
  doc: XmlDocument,
  crossing: Crossing,
  answer: CrossingAnswer,
): XmlDocument {
  const unit = findElement(doc.root, crossing.unitKey);
  const found = unit && innermost(unit.children, crossing.offset);
  if (!found) return doc;
  const { el, local } = found;
  if (answer === 'remove') return removeTag(doc, el.key);
  const { left, right } = cut(el.children, local);
  const { inside, tail } = withoutTail(left);
  if (answer === 'back') {
    return withRoot(
      doc,
      replaceNode(doc.root, el.key, () => [...left, withChildren(el, right)]),
    );
  }
  // 메모와 번호표는 앞쪽 조각에 남는다.
  const memo = memoOf(doc, el.key);
  const root = memo ? replaceNode(doc.root, memo.key, () => []) : doc.root;
  const rest =
    answer === 'split'
      ? [
          element(
            el.name,
            el.attrs.filter((a) => a.name !== 'xml:id'),
            right,
          ),
        ]
      : right;
  return withRoot(
    doc,
    replaceNode(root, el.key, () => [
      withChildren(el, inside),
      ...(memo ? [memo] : []),
      ...tail,
      ...rest,
    ]),
  );
}
