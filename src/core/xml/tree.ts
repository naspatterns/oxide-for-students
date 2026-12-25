/** 바뀌지 않는(immutable) XML 나무. 고칠 때는 새 나무를 만들고, 손대지 않은 가지의 key는 그대로 둔다. */

export interface Attr {
  readonly name: string;
  readonly value: string;
}
export interface XmlText {
  readonly kind: 'text';
  readonly key: number;
  readonly text: string;
}
export interface XmlElement {
  readonly kind: 'element';
  readonly key: number;
  readonly name: string;
  readonly attrs: readonly Attr[];
  readonly children: readonly XmlNode[];
}
export interface XmlComment {
  readonly kind: 'comment';
  readonly key: number;
  readonly text: string;
}
export interface XmlPi {
  readonly kind: 'pi';
  readonly key: number;
  readonly target: string;
  readonly data: string;
}
export type XmlNode = XmlText | XmlElement | XmlComment | XmlPi;
export interface XmlDocument {
  readonly prolog: readonly (XmlComment | XmlPi)[];
  readonly root: XmlElement;
  readonly epilog: readonly (XmlComment | XmlPi)[];
}

let nextKey = 1;
const newKey = () => nextKey++;

export const text = (value: string): XmlText => ({ kind: 'text', key: newKey(), text: value });
export const comment = (value: string): XmlComment => ({
  kind: 'comment',
  key: newKey(),
  text: value,
});
export const pi = (target: string, data: string): XmlPi => ({
  kind: 'pi',
  key: newKey(),
  target,
  data,
});

export function element(
  name: string,
  attrs: Readonly<Record<string, string | undefined>> | readonly Attr[] = {},
  children: readonly (XmlNode | string)[] = [],
): XmlElement {
  const list: Attr[] = Array.isArray(attrs)
    ? [...(attrs as readonly Attr[])]
    : Object.entries(attrs as Record<string, string | undefined>).flatMap(([n, value]) =>
        value === undefined ? [] : [{ name: n, value }],
      );
  return {
    kind: 'element',
    key: newKey(),
    name,
    attrs: list,
    children: children.map((c) => (typeof c === 'string' ? text(c) : c)),
  };
}

/** 이름을 확인한 요소. 확인에 실패한 쪽에서도 다른 요소일 수 있음을 타입이 안다. */
export type Named<N extends string> = XmlElement & { readonly name: N };
export function isElement(node: XmlNode | undefined): node is XmlElement;
export function isElement<N extends string>(node: XmlNode | undefined, name: N): node is Named<N>;
export function isElement(node: XmlNode | undefined, name?: string): boolean {
  return node?.kind === 'element' && (name === undefined || node.name === name);
}

export const getAttr = (el: XmlElement, name: string): string | undefined =>
  el.attrs.find((a) => a.name === name)?.value;

/** 값이 undefined이면 속성을 뺀다. */
export function withAttr(el: XmlElement, name: string, value: string | undefined): XmlElement {
  const rest = el.attrs.filter((a) => a.name !== name);
  if (value === undefined) return { ...el, attrs: rest };
  if (rest.length === el.attrs.length) return { ...el, attrs: [...rest, { name, value }] };
  return { ...el, attrs: el.attrs.map((a) => (a.name === name ? { name, value } : a)) };
}

export const withChildren = (el: XmlElement, children: readonly XmlNode[]): XmlElement => ({
  ...el,
  children,
});

export const childElement = (el: XmlElement | undefined, name: string): XmlElement | undefined =>
  el?.children.find((c): c is XmlElement => isElement(c, name));

export const isBlank = (value: string): boolean => /^[ \t\r\n]*$/.test(value);

/** 이웃한 글자 마디를 하나로 합치고 빈 것을 뺀다. */
export function mergeText(children: readonly XmlNode[]): XmlNode[] {
  const out: XmlNode[] = [];
  for (const child of children) {
    const last = out[out.length - 1];
    if (child.kind === 'text') {
      if (child.text === '') continue;
      if (last?.kind === 'text') {
        out[out.length - 1] = { ...last, text: last.text + child.text };
        continue;
      }
    }
    out.push(child);
  }
  return out;
}

export function* descendants(el: XmlElement): Generator<XmlElement> {
  yield el;
  for (const child of el.children) if (child.kind === 'element') yield* descendants(child);
}

/** 뿌리에서 key까지의 길(뿌리와 자신 포함). 없으면 빈 배열. */
export function pathTo(root: XmlElement, key: number): XmlNode[] {
  if (root.key === key) return [root];
  for (const child of root.children) {
    if (child.key === key) return [root, child];
    if (child.kind === 'element') {
      const rest = pathTo(child, key);
      if (rest.length > 0) return [root, ...rest];
    }
  }
  return [];
}

export function findElement(root: XmlElement, key: number): XmlElement | undefined {
  const node = pathTo(root, key).at(-1);
  return isElement(node) ? node : undefined;
}

/** key 마디를 fn이 돌려준 마디들로 바꾼다. 바뀐 가지만 새로 만든다. */
export function replaceNode(
  root: XmlElement,
  key: number,
  fn: (node: XmlNode) => readonly XmlNode[],
): XmlElement {
  let changed = false;
  const children: XmlNode[] = [];
  for (const child of root.children) {
    if (child.key === key) {
      children.push(...fn(child));
      changed = true;
    } else if (child.kind === 'element' && !changed) {
      const next = replaceNode(child, key, fn);
      if (next !== child) changed = true;
      children.push(next);
    } else {
      children.push(child);
    }
  }
  return changed ? withChildren(root, mergeText(children)) : root;
}

export function updateElement(
  root: XmlElement,
  key: number,
  fn: (el: XmlElement) => XmlElement,
): XmlElement {
  if (root.key === key) return fn(root);
  return replaceNode(root, key, (node) => (node.kind === 'element' ? [fn(node)] : [node]));
}

export const withRoot = (doc: XmlDocument, root: XmlElement): XmlDocument =>
  root === doc.root ? doc : { ...doc, root };
