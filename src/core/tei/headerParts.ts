/** 헤더에 필요한 것만 두기: 처음 쓸 때 더하고, 아무도 쓰지 않으면 뺀다. */
import {
  childElement,
  element,
  findElement,
  isElement,
  pathTo,
  replaceNode,
  updateElement,
  withChildren,
  withRoot,
  type XmlDocument,
  type XmlElement,
} from '../xml/tree.ts';

/** teiHeader 아래의 길(예: encodingDesc/classDecl)을 따라가며 없는 것은 만들고, 그 끝에 child를 더한다. */
export function insertHeaderPart(
  doc: XmlDocument,
  path: readonly string[],
  child: XmlElement,
): XmlDocument {
  const add = (parent: XmlElement, names: readonly string[]): XmlElement => {
    const [name, ...rest] = names;
    if (name === undefined) return withChildren(parent, [...parent.children, child]);
    const known = childElement(parent, name);
    if (known) return updateElement(parent, known.key, (el) => add(el, rest));
    const at = parent.children.findIndex((c) => isElement(c, 'revisionDesc'));
    return withChildren(
      parent,
      parent.children.toSpliced(at < 0 ? parent.children.length : at, 0, add(element(name), rest)),
    );
  };
  const header = childElement(doc.root, 'teiHeader');
  return header
    ? withRoot(
        doc,
        updateElement(doc.root, header.key, (el) => add(el, path)),
      )
    : doc;
}

/** 이것을 빼고, 그래서 비게 된 윗것들도 함께 뺀다. */
export function pruneHeader(doc: XmlDocument, key: number): XmlDocument {
  const path = pathTo(doc.root, key).filter((n) => isElement(n));
  let root = doc.root;
  for (const el of path.reverse()) {
    const now = findElement(root, el.key);
    const empty = now === undefined || now.children.length === 0;
    if (el.key !== key && (el.name === 'teiHeader' || !empty)) break;
    root = replaceNode(root, el.key, () => []);
  }
  return withRoot(doc, root);
}
