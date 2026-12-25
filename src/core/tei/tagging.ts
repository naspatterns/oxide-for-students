/** 태그 붙이기·떼기·메모. 자리는 덩이(문단) 본문의 UTF-16 순번이며 note의 말은 세지 않는다. */
import {
  descendants,
  element,
  findElement,
  getAttr,
  isElement,
  mergeText,
  pathTo,
  replaceNode,
  text,
  updateElement,
  withAttr,
  withChildren,
  withRoot,
  type XmlDocument,
  type XmlElement,
  type XmlNode,
} from '../xml/tree.ts';
import { canLink, cleanValue } from './elements.ts';
import { plainText, unitsOf, unitText } from './units.ts';

export interface TagSpec {
  readonly element: string;
  readonly type?: string;
}
export interface Range {
  readonly start: number;
  readonly end: number;
}
export interface TagRequest extends TagSpec, Range {
  readonly unitKey: number;
  readonly memo?: string;
  /** type 말고 더 적을 속성(subtype, corresp, cert, ana). */
  readonly attrs?: Readonly<Record<string, string | undefined>>;
}
export type TagResult =
  | { readonly ok: true; readonly doc: XmlDocument; readonly key: number }
  | {
      readonly ok: false;
      readonly reason: 'crossing';
      /** 엇갈린 태그와, 그 태그의 자리. */
      readonly other: XmlElement;
      readonly range: Range;
    }
  | { readonly ok: false; readonly reason: 'empty' };

interface Crossing {
  readonly crossing: XmlElement;
  readonly range: Range;
}

/** 앞뒤의 빈칸은 구간에서 뺀다. */
export function trimRange(value: string, range: Range): Range {
  let { start, end } = range;
  while (start < end && /\s/.test(value[start] ?? '')) start++;
  while (end > start && /\s/.test(value[end - 1] ?? '')) end--;
  return { start, end };
}

const memoTargetOf = (node: XmlNode): string | undefined =>
  isElement(node, 'note') ? getAttr(node, 'target') : undefined;

/** el 안의 [start, end)를 make가 만든 요소로 감싼다. 같은 범위의 태그가 있으면 그 안쪽에 넣는다. */
function wrap(
  el: XmlElement,
  range: Range,
  make: (children: readonly XmlNode[]) => XmlElement,
  base = 0,
): XmlElement | Crossing {
  const before: XmlNode[] = [];
  const inside: XmlNode[] = [];
  const after: XmlNode[] = [];
  let pos = base;
  for (const [index, child] of el.children.entries()) {
    const from = pos;
    const to = from + plainText(child).length;
    pos = to;
    if (from === to) {
      // 너비가 없는 것(메모 등): 안쪽이거나, 감싼 태그에 딸린 메모이면 함께 간다.
      const target = memoTargetOf(child);
      const belongs =
        from === range.end &&
        target !== undefined &&
        inside.some((n) => isElement(n) && `#${getAttr(n, 'xml:id')}` === target);
      if (belongs || (range.start < from && from < range.end)) inside.push(child);
      else (from <= range.start ? before : after).push(child);
    } else if (to <= range.start) before.push(child);
    else if (from >= range.end) after.push(child);
    else if (child.kind === 'text') {
      const a = Math.max(range.start - from, 0);
      const b = Math.min(range.end - from, child.text.length);
      if (a > 0) before.push({ ...child, text: child.text.slice(0, a) });
      inside.push(text(child.text.slice(a, b)));
      if (b < child.text.length) after.push(text(child.text.slice(b)));
    } else if (child.kind === 'element') {
      if (from <= range.start && range.end <= to) {
        const next = wrap(child, range, make, from);
        if ('crossing' in next) return next;
        return withChildren(el, el.children.with(index, next));
      }
      if (range.start <= from && to <= range.end) inside.push(child);
      else return { crossing: child, range: { start: from, end: to } };
    }
  }
  return withChildren(el, mergeText([...before, make(mergeText(inside)), ...after]));
}

/** 다음 차례의 xml:id(m1, m2 …). 이미 있는 번호는 건드리지 않는다. */
function nextId(root: XmlElement, prefix: string): string {
  let max = 0;
  for (const el of descendants(root)) {
    const m = new RegExp(`^${prefix}(\\d+)$`).exec(getAttr(el, 'xml:id') ?? '');
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `${prefix}${max + 1}`;
}

export function addTag(doc: XmlDocument, request: TagRequest): TagResult {
  const unit = findElement(doc.root, request.unitKey);
  if (!unit) return { ok: false, reason: 'empty' };
  const range = trimRange(unitText(unit), request);
  if (range.start >= range.end) return { ok: false, reason: 'empty' };
  // note를 고르면 구간은 seg로 남기고 나의 말은 바로 뒤의 note에 담는다.
  const name = request.element === 'note' ? 'seg' : request.element;
  const made = element(name, {
    type: cleanValue(request.type ?? '') || undefined,
    ...request.attrs,
  });
  const next = wrap(unit, range, (children) => withChildren(made, children));
  if ('crossing' in next) {
    return { ok: false, reason: 'crossing', other: next.crossing, range: next.range };
  }
  const tagged = withRoot(
    doc,
    updateElement(doc.root, unit.key, () => next),
  );
  const memo = request.memo?.trim();
  return { ok: true, doc: memo ? setMemo(tagged, made.key, memo) : tagged, key: made.key };
}

/** 이 태그에 딸린 메모(바로 뒤에 놓인 note). */
export function memoOf(doc: XmlDocument, key: number): XmlElement | undefined {
  const path = pathTo(doc.root, key);
  const el = path.at(-1);
  const parent = path.at(-2);
  const id = isElement(el) ? getAttr(el, 'xml:id') : undefined;
  if (!id || !isElement(parent)) return undefined;
  return parent.children.find((c): c is XmlElement => memoTargetOf(c) === `#${id}`);
}

/** 이 번호표를 가리키는 곳이 있는가. */
export const isReferenced = (root: XmlElement, id: string): boolean =>
  [...descendants(root)].some((el) =>
    el.attrs.some((a) => a.name !== 'xml:id' && a.value.split(/\s+/).includes(`#${id}`)),
  );

/** 메모를 적거나(없으면 만든다) 고치거나 지운다(빈 글). */
export function setMemo(doc: XmlDocument, key: number, value: string): XmlDocument {
  const memo = value.trim();
  const existing = memoOf(doc, key);
  if (existing) {
    if (memo) {
      return withRoot(
        doc,
        updateElement(doc.root, existing.key, (n) => withChildren(n, [text(memo)])),
      );
    }
    let root = replaceNode(doc.root, existing.key, () => []);
    root = updateElement(root, key, (el) => {
      const id = getAttr(el, 'xml:id');
      // 메모 때문에 붙였던 번호는 가리키는 곳이 없으면 함께 뗀다.
      return id && /^m\d+$/.test(id) && !isReferenced(root, id)
        ? withAttr(el, 'xml:id', undefined)
        : el;
    });
    return withRoot(doc, root);
  }
  const el = findElement(doc.root, key);
  if (!memo || !el) return doc;
  const id = getAttr(el, 'xml:id') ?? nextId(doc.root, 'm');
  const root = replaceNode(doc.root, key, (node) =>
    isElement(node)
      ? [withAttr(node, 'xml:id', id), element('note', { type: '메모', target: `#${id}` }, [memo])]
      : [node],
  );
  return withRoot(doc, root);
}

/** 태그를 뗀다. 글자는 그대로 남고, 딸린 메모는 함께 사라진다. */
export function removeTag(doc: XmlDocument, key: number): XmlDocument {
  const memo = memoOf(doc, key);
  let root = memo ? replaceNode(doc.root, memo.key, () => []) : doc.root;
  root = replaceNode(root, key, (node) => {
    if (!isElement(node)) return [node];
    return node.name === 'note' ? [] : node.children;
  });
  return withRoot(doc, root);
}

/** 요소의 이름과 type 값을 바꾼다. */
export function changeTag(doc: XmlDocument, key: number, spec: TagSpec): XmlDocument {
  return withRoot(
    doc,
    updateElement(doc.root, key, (el) =>
      withAttr(
        {
          ...el,
          name: spec.element,
          attrs: canLink(spec.element) ? el.attrs : el.attrs.filter((a) => a.name !== 'ref'),
        },
        'type',
        cleanValue(spec.type ?? '') || undefined,
      ),
    ),
  );
}

/** 문서에서 이미 쓴 (요소, type) 짝. 많이 쓴 것부터. 메뉴 위쪽에 "내가 쓰는 이름"으로 놓는다. */
export function usedTags(
  doc: XmlDocument,
  names: readonly string[],
): { readonly spec: TagSpec; readonly count: number; readonly keys: readonly number[] }[] {
  const found = new Map<string, { spec: TagSpec; keys: number[] }>();
  const body = doc.root.children.find((c) => isElement(c, 'text'));
  if (!isElement(body)) return [];
  // 묶음 바로 아래의 quote(풀이의 대상이 되는 본문)는 구절의 태그가 아니라 구조다.
  const blocks = new Set(unitsOf(doc).flatMap((u) => (u.el.name === 'quote' ? u.el.key : [])));
  for (const el of descendants(body)) {
    if (!names.includes(el.name) || el.name === 'note' || blocks.has(el.key)) continue;
    const type = getAttr(el, 'type');
    const id = `${el.name}\u0000${type ?? ''}`;
    const entry = found.get(id) ?? { spec: { element: el.name, type }, keys: [] };
    entry.keys.push(el.key);
    found.set(id, entry);
  }
  return [...found.values()]
    .map((e) => ({ ...e, count: e.keys.length }))
    .sort((a, b) => b.count - a.count);
}
