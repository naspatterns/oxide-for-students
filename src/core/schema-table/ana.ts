/**
 * type을 쓸 수 없는 요소의 범주: ana가 가리키는 이름을 헤더의 taxonomy에 적는다.
 * 문서에서 쓰는 이름만 적혀 있고, 아무도 쓰지 않으면 빠진다. 화자의 listPerson과 같은 약속이다.
 */
import { freeId, idsIn, toId } from '../structure/ids.ts';
import {
  childElement,
  descendants,
  element,
  getAttr,
  isElement,
  updateElement,
  withAttr,
  withChildren,
  withRoot,
  type XmlDocument,
  type XmlElement,
} from '../xml/tree.ts';
import { cleanValue } from '../tei/elements.ts';
import { insertHeaderPart, pruneHeader } from '../tei/headerParts.ts';
import { isReferenced } from '../tei/tagging.ts';
import { fullText } from '../tei/units.ts';

const TAXONOMY = '스키마표';

export interface AnaValue {
  readonly type: string;
  readonly subtype?: string;
}

const ourTaxonomy = (doc: XmlDocument): XmlElement | undefined => {
  const header = childElement(doc.root, 'teiHeader');
  return header
    ? [...descendants(header)].find(
        (el) => el.name === 'taxonomy' && getAttr(el, 'xml:id')?.startsWith(TAXONOMY),
      )
    : undefined;
};
const nameOf = (category: XmlElement): string => {
  const desc = childElement(category, 'catDesc');
  return cleanValue(desc ? fullText(desc) : (getAttr(category, 'xml:id') ?? ''));
};
const categoriesIn = (el: XmlElement | undefined): XmlElement[] =>
  el?.children.filter((c): c is XmlElement => isElement(c, 'category')) ?? [];

/** 헤더에 적힌 번호표 → 이름. 번호표는 화자의 이름과 겹칠 수 있어 이름과 다를 때가 있다. */
export function declaredValues(doc: XmlDocument): ReadonlyMap<string, AnaValue> {
  const found = new Map<string, AnaValue>();
  for (const main of categoriesIn(ourTaxonomy(doc))) {
    const type = nameOf(main);
    const id = getAttr(main, 'xml:id');
    if (id) found.set(id, { type });
    for (const sub of categoriesIn(main)) {
      const subId = getAttr(sub, 'xml:id');
      if (subId) found.set(subId, { type, subtype: nameOf(sub) });
    }
  }
  return found;
}

/** ana의 글 → 범주들. "#질문 #질문.되물음"은 하나의 범주와 그 세부 분류다. */
export function readAna(
  ana: string | undefined,
  declared: ReadonlyMap<string, AnaValue>,
): AnaValue[] {
  const out: AnaValue[] = [];
  for (const token of ana?.split(/\s+/).filter(Boolean) ?? []) {
    const id = token.replace(/^#/, '');
    const value = declared.get(id) ?? { type: id };
    const at = out.findIndex((v) => v.type === value.type);
    if (at < 0) out.push(value);
    else if (value.subtype) out[at] = value;
  }
  return out;
}

/** 범주들을 ana의 글로 적는다. 헤더에 없는 이름은 더한다. */
export function writeAna(
  start: XmlDocument,
  values: readonly AnaValue[],
): { readonly doc: XmlDocument; readonly ana: string | undefined } {
  let doc = start;
  const tokens: string[] = [];
  const idFor = (type: string, subtype?: string) =>
    [...declaredValues(doc)].find(([, v]) => v.type === type && v.subtype === subtype)?.[0];
  for (const { type, subtype } of values) {
    let id = idFor(type);
    if (!id) {
      id = freeId(idsIn(doc.root), toId(type, '범주'));
      const made = element('category', { 'xml:id': id }, [element('catDesc', {}, [type])]);
      const taxonomy = ourTaxonomy(doc);
      doc = taxonomy
        ? append(doc, taxonomy, made)
        : insertHeaderPart(
            doc,
            ['encodingDesc', 'classDecl'],
            element('taxonomy', { 'xml:id': freeId(idsIn(doc.root), TAXONOMY) }, [made]),
          );
    }
    tokens.push(`#${id}`);
    if (!subtype) continue;
    let sub = idFor(type, subtype);
    if (!sub) {
      sub = freeId(idsIn(doc.root), `${id}.${toId(subtype, '')}`);
      const main = categoriesIn(ourTaxonomy(doc)).find((c) => getAttr(c, 'xml:id') === id);
      const made = element('category', { 'xml:id': sub }, [element('catDesc', {}, [subtype])]);
      if (main) doc = append(doc, main, made);
    }
    tokens.push(`#${sub}`);
  }
  return { doc, ana: tokens.join(' ') || undefined };
}
const append = (doc: XmlDocument, to: XmlElement, child: XmlElement): XmlDocument =>
  withRoot(
    doc,
    updateElement(doc.root, to.key, (el) => withChildren(el, [...el.children, child])),
  );

/** 이 요소의 범주들을 통째로 바꾼다. */
export function setAna(doc: XmlDocument, key: number, values: readonly AnaValue[]): XmlDocument {
  const written = writeAna(doc, values);
  return dropUnusedCategories(
    withRoot(
      written.doc,
      updateElement(written.doc.root, key, (el) => withAttr(el, 'ana', written.ana)),
    ),
  );
}

/** 아무도 가리키지 않게 된 이름을 헤더에서 뺀다. */
export function dropUnusedCategories(start: XmlDocument): XmlDocument {
  let doc = start;
  const unused = (el: XmlElement) => {
    const id = getAttr(el, 'xml:id');
    return id !== undefined && !isReferenced(doc.root, id);
  };
  for (const main of categoriesIn(ourTaxonomy(start))) {
    for (const sub of categoriesIn(main)) if (unused(sub)) doc = pruneHeader(doc, sub.key);
    const now = categoriesIn(ourTaxonomy(doc)).find((c) => c.key === main.key);
    if (now && categoriesIn(now).length === 0 && unused(now)) doc = pruneHeader(doc, now.key);
  }
  return doc;
}
