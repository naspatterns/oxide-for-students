/** 단위의 번호(n)와 번호표(xml:id). 한 번 붙은 번호표는 바꾸지 않는다. */
import {
  descendants,
  getAttr,
  isElement,
  withAttr,
  withChildren,
  type XmlElement,
} from '../xml/tree.ts';

export const idsIn = (root: XmlElement): Set<string> =>
  new Set([...descendants(root)].flatMap((el) => getAttr(el, 'xml:id') ?? []));

/** 바라는 번호표가 이미 있으면 -2, -3 …을 붙인다. */
export function freeId(used: ReadonlySet<string>, wanted: string): string {
  if (!used.has(wanted)) return wanted;
  let k = 2;
  while (used.has(`${wanted}-${k}`)) k++;
  return `${wanted}-${k}`;
}

export function nextNumbered(used: ReadonlySet<string>, prefix: string): string {
  let max = 0;
  for (const id of used) {
    const m = /^(.*?)(\d+)$/.exec(id);
    if (m?.[1] === prefix) max = Math.max(max, Number(m[2]));
  }
  return `${prefix}${max + 1}`;
}

/** 빈칸과 기호를 빼고 번호표로 쓸 수 있는 글만 남긴다. */
export const toId = (value: string, fallback: string): string => {
  const cleaned = value.normalize('NFC').replace(/[^\p{L}\p{Nd}_.-]+/gu, '');
  return /^[\p{L}_]/u.test(cleaned) ? cleaned : `${fallback}${cleaned}`;
};

/** 나눈 뒤쪽 조각의 번호: 3 → 3-1, 3-1 → 3-2. 앞쪽 조각은 제 번호를 지킨다. */
export function splitNumbers(
  root: XmlElement,
  el: XmlElement,
): { 'xml:id': string | undefined; n: string | undefined } {
  const text = root.children.find((c) => isElement(c, 'text'));
  const all = isElement(text) ? [...descendants(text)] : [];
  const stem = (value: string | undefined) => value?.replace(/-\d+$/, '');
  const id = stem(getAttr(el, 'xml:id'));
  const n = stem(getAttr(el, 'n'));
  let max = 0;
  for (const other of all) {
    for (const [value, base] of [
      [getAttr(other, 'xml:id'), id],
      [getAttr(other, 'n'), n],
    ]) {
      if (base === undefined || !value?.startsWith(`${base}-`)) continue;
      const k = value.slice(base.length + 1);
      if (/^\d+$/.test(k)) max = Math.max(max, Number(k));
    }
  }
  const used = idsIn(root);
  while (id !== undefined && used.has(`${id}-${max + 1}`)) max++;
  return {
    'xml:id': id === undefined ? undefined : `${id}-${max + 1}`,
    n: n === undefined ? undefined : `${n}-${max + 1}`,
  };
}

/** 사라지는 번호표를 가리키던 곳을 이어받은 단위로 돌린다. */
export function redirect(
  root: XmlElement,
  from: string | undefined,
  to: string | undefined,
): XmlElement {
  if (!from || !to || from === to) return root;
  const visit = (el: XmlElement): XmlElement => {
    let next = el;
    for (const a of el.attrs) {
      if (a.name === 'xml:id') continue;
      const words = a.value.split(' ');
      if (!words.includes(`#${from}`)) continue;
      next = withAttr(next, a.name, words.map((w) => (w === `#${from}` ? `#${to}` : w)).join(' '));
    }
    const children = next.children.map((c) => (isElement(c) ? visit(c) : c));
    return children.some((c, i) => c !== next.children[i]) ? withChildren(next, children) : next;
  };
  return visit(root);
}
