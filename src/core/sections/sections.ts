/** 구획: 한 번에 작업할 만큼으로 나눈 글의 범위. 구조(div)가 아니라 standOff의 기록이다. */
import { ensureId, unitAround } from '../schema-table/marks.ts';
import { editStandOff, standOffOf } from '../tei/standOff.ts';
import { fullText, unitsOf, type Unit } from '../tei/units.ts';
import {
  descendants,
  element,
  findElement,
  getAttr,
  isElement,
  withChildren,
  type XmlDocument,
  type XmlElement,
} from '../xml/tree.ts';

const TYPE = '구획';

export interface Section {
  readonly key: number;
  readonly name: string;
  readonly from: string;
  readonly to: string;
  /** 구획에 든 줄(글의 차례대로). */
  readonly lines: readonly Unit[];
}

const isGroup = (el: XmlElement) => el.name === 'spanGrp' && getAttr(el, 'type') === TYPE;
const spansOf = (doc: XmlDocument): XmlElement[] =>
  (standOffOf(doc)?.children ?? [])
    .filter((c) => isElement(c))
    .filter(isGroup)
    .flatMap((g) => g.children.filter((c) => isElement(c, 'span')));

/** 이 줄을 담은 단위(발언, 조목)의 첫 줄과 끝 줄의 차례. */
function around(doc: XmlDocument, lines: readonly Unit[], id: string): [number, number] | null {
  const at = lines.findIndex((u) => getAttr(u.el, 'xml:id') === id);
  const line = lines[at];
  if (!line) return null;
  const unit = unitAround(doc, line.el.key);
  if (!unit) return [at, at];
  const inside = new Set([...descendants(unit)].map((x) => x.key));
  const all = lines.flatMap((u, i) => (inside.has(u.el.key) ? i : []));
  return [Math.min(at, ...all), Math.max(at, ...all)];
}

export function sectionsOf(doc: XmlDocument): Section[] {
  const spans = spansOf(doc);
  if (spans.length === 0) return [];
  const lines = unitsOf(doc);
  return spans.map((el) => {
    const id = (name: string) => (getAttr(el, name) ?? '').replace(/^#/, '');
    const a = around(doc, lines, id('from'));
    const b = around(doc, lines, id('to'));
    return {
      key: el.key,
      name: fullText(el).trim(),
      from: id('from'),
      to: id('to'),
      lines: a && b ? lines.slice(a[0], b[1] + 1) : [],
    };
  });
}

export const WHOLE = '글 전체';
/** 구획을 나누지 않았으면 글 전체를 한 구획으로 본다. */
export function sectionsOrWhole(doc: XmlDocument): Section[] {
  const known = sectionsOf(doc);
  return known.length > 0
    ? known
    : [{ key: -1, name: WHOLE, from: '', to: '', lines: unitsOf(doc) }];
}

export const lettersIn = (section: Section): number =>
  section.lines.reduce((sum, u) => sum + Array.from(u.text.replace(/\s/g, '')).length, 0);

/** "발언 1–5", "문단 3" */
export function rangeWords(section: Section): string {
  const ends = [section.lines[0], section.lines.at(-1)].map((u) => u?.n ?? '');
  const [a = '', b = ''] = ends;
  if (section.lines.length === 0) return '';
  return a === b ? `${a || '1'}` : `${a || '처음'}–${b || '끝'}`;
}

export type SectionResult =
  | { readonly ok: true; readonly doc: XmlDocument }
  | { readonly ok: false; readonly message: string };

const linesInside = (doc: XmlDocument, key: number): Unit[] => {
  const el = findElement(doc.root, key);
  const keys = new Set(el ? [...descendants(el)].map((x) => x.key) : []);
  return unitsOf(doc).filter((u) => keys.has(u.el.key));
};

/** first와 last는 개요에서 고른 단위나 줄. 앞뒤가 바뀌어도 된다. */
export function addSection(
  doc: XmlDocument,
  value: string,
  first: number,
  last: number,
): SectionResult {
  const name = value.normalize('NFC').replace(/\s+/g, ' ').trim();
  const known = sectionsOf(doc);
  if (!name) return { ok: false, message: '구획의 이름을 적어 주세요.' };
  if (known.some((s) => s.name === name))
    return { ok: false, message: `“${name}”이라는 구획이 이미 있습니다. 다른 이름을 적어 주세요.` };
  const lines = unitsOf(doc);
  const order = new Map(lines.map((u, i) => [u.el.key, i]));
  const at = [...linesInside(doc, first), ...linesInside(doc, last)]
    .filter((u) => u.el.name !== 'speaker')
    .map((u) => order.get(u.el.key) ?? 0);
  if (at.length === 0) return { ok: false, message: '범위를 골라 주세요.' };
  const a = lines[Math.min(...at)];
  const b = lines[Math.max(...at)];
  if (!a || !b) return { ok: false, message: '범위를 골라 주세요.' };
  const one = ensureId(doc, a.el.key);
  const two = ensureId(one.doc, b.el.key);
  const made = element('span', { from: `#${one.id}`, to: `#${two.id}` }, [name]);
  const next = putSpans(two.doc, [...spansOf(two.doc), made]);
  const mine = sectionsOf(next).find((s) => s.name === name);
  const keys = new Set(mine?.lines.map((u) => u.el.key));
  const other = known.find((s) => s.lines.some((u) => keys.has(u.el.key)));
  if (other) {
    return {
      ok: false,
      message: `“${other.name}”과(와) 겹치는 곳이 있습니다. 겹치지 않게 범위를 골라 주세요.`,
    };
  }
  return { ok: true, doc: next };
}

/** 글에 놓인 차례로 적는다. */
function putSpans(doc: XmlDocument, spans: readonly XmlElement[]): XmlDocument {
  const order = new Map(unitsOf(doc).map((u, i) => [`#${getAttr(u.el, 'xml:id') ?? ''}`, i]));
  const sorted = [...spans].sort(
    (a, b) =>
      (order.get(getAttr(a, 'from') ?? '') ?? Infinity) -
      (order.get(getAttr(b, 'from') ?? '') ?? Infinity),
  );
  return editStandOff(doc, (children) => {
    const known = children.find(isGroup);
    if (sorted.length === 0) return children.filter((c) => !isGroup(c));
    return known
      ? children.map((c) => (c === known ? withChildren(c, sorted) : c))
      : [element('spanGrp', { type: TYPE }, sorted), ...children];
  });
}

export function renameSection(doc: XmlDocument, key: number, value: string): SectionResult {
  const name = value.normalize('NFC').replace(/\s+/g, ' ').trim();
  if (!name) return { ok: false, message: '구획의 이름을 적어 주세요.' };
  if (sectionsOf(doc).some((s) => s.key !== key && s.name === name))
    return { ok: false, message: `“${name}”이라는 구획이 이미 있습니다. 다른 이름을 적어 주세요.` };
  return {
    ok: true,
    doc: putSpans(
      doc,
      spansOf(doc).map((s) =>
        s.key === key ? withChildren(s, element('x', {}, [name]).children) : s,
      ),
    ),
  };
}
/** 구획을 없앤다. 본문과 표시는 그대로다. */
export const removeSection = (doc: XmlDocument, key: number): XmlDocument =>
  putSpans(
    doc,
    spansOf(doc).filter((s) => s.key !== key),
  );
/** 다음 구획의 이름을 미리 채운다. */
export const nextSectionName = (doc: XmlDocument): string => {
  const names = new Set(sectionsOf(doc).map((s) => s.name));
  let n = names.size + 1;
  while (names.has(`${n}구획`)) n++;
  return `${n}구획`;
};
