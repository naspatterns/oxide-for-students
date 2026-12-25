/** 본문 밖의 기록(구획, 전거 표)을 두는 자리: teiHeader와 text 사이의 standOff. 비면 함께 사라진다. */
import {
  childElement,
  element,
  isElement,
  updateElement,
  withChildren,
  withRoot,
  type XmlDocument,
  type XmlElement,
} from '../xml/tree.ts';

export const standOffOf = (doc: XmlDocument): XmlElement | undefined =>
  childElement(doc.root, 'standOff');

export function editStandOff(
  doc: XmlDocument,
  fn: (children: readonly XmlElement[]) => readonly XmlElement[],
): XmlDocument {
  const known = standOffOf(doc);
  const next = fn(known?.children.filter((c) => isElement(c)) ?? []);
  if (known) {
    if (next.length === 0)
      return withRoot(
        doc,
        withChildren(
          doc.root,
          doc.root.children.filter((c) => c !== known),
        ),
      );
    return withRoot(
      doc,
      updateElement(doc.root, known.key, (el) => withChildren(el, next)),
    );
  }
  if (next.length === 0) return doc;
  const at = doc.root.children.findIndex((c) => isElement(c, 'text'));
  return withRoot(
    doc,
    withChildren(
      doc.root,
      doc.root.children.toSpliced(
        at < 0 ? doc.root.children.length : at,
        0,
        element('standOff', {}, next),
      ),
    ),
  );
}
