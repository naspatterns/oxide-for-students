/** 화자: 발언의 who가 가리키는 사람을 헤더의 particDesc/listPerson에 적는다. */
import { isReferenced } from '../tei/tagging.ts';
import { fullText } from '../tei/units.ts';
import { standOffOf } from '../tei/standOff.ts';
import { insertHeaderPart, pruneHeader } from '../tei/headerParts.ts';
import {
  childElement,
  descendants,
  element,
  findElement,
  getAttr,
  isElement,
  pathTo,
  updateElement,
  withAttr,
  withChildren,
  withRoot,
  type XmlDocument,
  type XmlElement,
} from '../xml/tree.ts';
import { freeId, idsIn, toId } from './ids.ts';

export interface Person {
  readonly id: string;
  readonly name: string;
}
const tidy = (s: string) => s.normalize('NFC').replace(/\s+/g, ' ').trim();

const personElements = (doc: XmlDocument): XmlElement[] => {
  const header = childElement(doc.root, 'teiHeader');
  return header ? [...descendants(header)].filter((el) => el.name === 'person') : [];
};

const readPeople = (elements: readonly XmlElement[]): Person[] =>
  elements.flatMap((el) => {
    const id = getAttr(el, 'xml:id');
    const name = childElement(el, 'persName');
    return id ? [{ id, name: name ? tidy(fullText(name)) : id }] : [];
  });
/** 전거 표의 인물(standOff). */
const inAuthority = (doc: XmlDocument): XmlElement[] => {
  const standOff = standOffOf(doc);
  return standOff ? [...descendants(standOff)].filter((el) => el.name === 'person') : [];
};

/** 화자들. 전거 항목이 된 화자는 전거 표에 적혀 있다. 화자가 아닌 전거의 인물은 넣지 않는다. */
export const peopleOf = (doc: XmlDocument): Person[] => {
  const moved = readPeople(inAuthority(doc));
  if (moved.length === 0) return readPeople(personElements(doc));
  const who = new Set([...descendants(doc.root)].flatMap((el) => getAttr(el, 'who') ?? []));
  return [...readPeople(personElements(doc)), ...moved.filter((p) => who.has(`#${p.id}`))];
};

export const personOf = (doc: XmlDocument, who: string | undefined): Person | undefined =>
  who ? peopleOf(doc).find((p) => `#${p.id}` === who) : undefined;

/** 이름으로 찾고, 없으면 헤더에 더한다. */
export function ensurePerson(doc: XmlDocument, value: string): { doc: XmlDocument; id: string } {
  const name = tidy(value);
  const known = [...peopleOf(doc), ...readPeople(inAuthority(doc))].find((p) => p.name === name);
  if (known) return { doc, id: known.id };
  const id = freeId(idsIn(doc.root), toId(name, '화자'));
  return { doc: addSpeaker(doc, id, name), id };
}

/** 헤더의 화자 목록에 더한다. */
export function addSpeaker(doc: XmlDocument, id: string, name: string): XmlDocument {
  const person = element('person', { 'xml:id': id }, [element('persName', {}, [name])]);
  const list = personElements(doc)
    .map((el) => pathTo(doc.root, el.key).at(-2))
    .find((p) => isElement(p, 'listPerson'));
  const add = (el: XmlElement, child: XmlElement) => withChildren(el, [...el.children, child]);
  if (list) {
    return withRoot(
      doc,
      updateElement(doc.root, list.key, (el) => add(el, person)),
    );
  }
  const partic = element('particDesc', {}, [element('listPerson', {}, [person])]);
  return insertHeaderPart(doc, ['profileDesc'], partic);
}

/** 아무 발언도 가리키지 않게 된 사람을 헤더에서 뺀다. 이름 말고 다른 것이 적혀 있으면 둔다. */
export function dropUnusedPerson(doc: XmlDocument, who: string | undefined): XmlDocument {
  const id = who?.replace(/^#/, '');
  if (!id || isReferenced(doc.root, id)) return doc;
  const person = personElements(doc).find((el) => getAttr(el, 'xml:id') === id);
  if (!person || person.children.length !== 1 || !childElement(person, 'persName')) return doc;
  return pruneHeader(doc, person.key);
}

/** 발언의 화자를 정하거나 바꾼다. 본문의 글자는 그대로다. 빈 이름이면 지정을 푼다. */
export function setSpeaker(doc: XmlDocument, key: number, name: string): XmlDocument {
  const sp = findElement(doc.root, key);
  if (!sp || sp.name !== 'sp') return doc;
  const before = getAttr(sp, 'who');
  const made = tidy(name) ? ensurePerson(doc, name) : { doc, id: undefined };
  const who = made.id && `#${made.id}`;
  if (who === before) return doc;
  const next = withRoot(
    made.doc,
    updateElement(made.doc.root, key, (el) => withAttr(el, 'who', who)),
  );
  return dropUnusedPerson(next, before);
}
