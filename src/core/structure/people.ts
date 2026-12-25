/** 화자: 발언의 who가 가리키는 사람을 헤더의 particDesc/listPerson에 적는다. */
import { isReferenced } from '../tei/tagging.ts';
import { fullText } from '../tei/units.ts';
import {
  childElement,
  descendants,
  element,
  findElement,
  getAttr,
  isElement,
  pathTo,
  replaceNode,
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

export const peopleOf = (doc: XmlDocument): Person[] =>
  personElements(doc).flatMap((el) => {
    const id = getAttr(el, 'xml:id');
    const name = childElement(el, 'persName');
    return id ? [{ id, name: name ? tidy(fullText(name)) : id }] : [];
  });

export const personOf = (doc: XmlDocument, who: string | undefined): Person | undefined =>
  who ? peopleOf(doc).find((p) => `#${p.id}` === who) : undefined;

/** 이름으로 찾고, 없으면 헤더에 더한다. */
export function ensurePerson(doc: XmlDocument, value: string): { doc: XmlDocument; id: string } {
  const name = tidy(value);
  const known = peopleOf(doc).find((p) => p.name === name);
  if (known) return { doc, id: known.id };
  const id = freeId(idsIn(doc.root), toId(name, '화자'));
  const person = element('person', { 'xml:id': id }, [element('persName', {}, [name])]);
  const list = personElements(doc)
    .map((el) => pathTo(doc.root, el.key).at(-2))
    .find((p) => isElement(p, 'listPerson'));
  const add = (el: XmlElement, child: XmlElement) => withChildren(el, [...el.children, child]);
  if (list) {
    return {
      id,
      doc: withRoot(
        doc,
        updateElement(doc.root, list.key, (el) => add(el, person)),
      ),
    };
  }
  const partic = element('particDesc', {}, [element('listPerson', {}, [person])]);
  const header = childElement(doc.root, 'teiHeader');
  if (!header) return { doc, id };
  const profile = childElement(header, 'profileDesc');
  const next = profile
    ? updateElement(header, profile.key, (el) => add(el, partic))
    : withChildren(header, insertBeforeRevision(header, element('profileDesc', {}, [partic])));
  return {
    id,
    doc: withRoot(
      doc,
      replaceNode(doc.root, header.key, () => [next]),
    ),
  };
}

function insertBeforeRevision(header: XmlElement, el: XmlElement) {
  const at = header.children.findIndex((c) => isElement(c, 'revisionDesc'));
  return header.children.toSpliced(at < 0 ? header.children.length : at, 0, el);
}

/** 아무 발언도 가리키지 않게 된 사람을 헤더에서 뺀다. 이름 말고 다른 것이 적혀 있으면 둔다. */
export function dropUnusedPerson(doc: XmlDocument, who: string | undefined): XmlDocument {
  const id = who?.replace(/^#/, '');
  if (!id || isReferenced(doc.root, id)) return doc;
  const person = personElements(doc).find((el) => getAttr(el, 'xml:id') === id);
  if (!person || person.children.length !== 1 || !childElement(person, 'persName')) return doc;
  const path = pathTo(doc.root, person.key).filter((n) => isElement(n));
  let root = doc.root;
  for (const el of path.reverse()) {
    const now = findElement(root, el.key);
    const empty = now === undefined || now.children.length === 0;
    if (el !== person && (el.name === 'teiHeader' || !empty)) break;
    root = replaceNode(root, el.key, () => []);
  }
  return withRoot(doc, root);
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
