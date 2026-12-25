/** 표시를 누가 제안했는지: 표시의 resp → 헤더 titleStmt의 respStmt. 형식은 docs/형식/TEI_저장모양.md 8절. */
import { freeId, idsIn } from '../structure/ids.ts';
import { insertHeaderPart, pruneHeader } from '../tei/headerParts.ts';
import { isReferenced } from '../tei/tagging.ts';
import { fullText } from '../tei/units.ts';
import {
  childElement,
  element,
  getAttr,
  isElement,
  updateElement,
  withAttr,
  withRoot,
  type XmlDocument,
  type XmlElement,
} from '../xml/tree.ts';

export type Proposer = 'ai' | 'peer';
const PREFIX: Readonly<Record<Proposer, string>> = { ai: 'AI제안', peer: '동료제안' };
const RESP = '표시를 제안함(확정은 저자)';

const statements = (doc: XmlDocument): XmlElement[] => {
  const file = childElement(childElement(doc.root, 'teiHeader'), 'fileDesc');
  return (
    childElement(file, 'titleStmt')?.children.filter((c): c is XmlElement =>
      isElement(c, 'respStmt'),
    ) ?? []
  );
};
const isOf = (id: string | undefined, by: Proposer) =>
  id === PREFIX[by] || (id?.startsWith(`${PREFIX[by]}-`) ?? false);

export function proposersOf(doc: XmlDocument): Record<Proposer, ReadonlySet<string>> {
  const ids = (by: Proposer) =>
    new Set(
      statements(doc)
        .flatMap((el) => getAttr(el, 'xml:id') ?? [])
        .filter((id) => isOf(id, by)),
    );
  return { ai: ids('ai'), peer: ids('peer') };
}

/** 이 표시가 by의 제안에서 비롯되었다고 적는다. 이미 적힌 출처는 남긴다. */
export function credit(start: XmlDocument, key: number, by: Proposer, name: string): XmlDocument {
  const label = name.replace(/\s+/g, ' ').trim() || (by === 'ai' ? 'AI' : '동료 검토');
  let doc = start;
  const known = statements(doc).find((el) => {
    const n = childElement(el, 'name');
    return isOf(getAttr(el, 'xml:id'), by) && n && fullText(n) === label;
  });
  let id = known && getAttr(known, 'xml:id');
  if (!id) {
    id = freeId(idsIn(doc.root), PREFIX[by]);
    doc = insertHeaderPart(
      doc,
      ['fileDesc', 'titleStmt'],
      element('respStmt', { 'xml:id': id }, [
        element('resp', {}, [RESP]),
        element('name', {}, [label]),
      ]),
    );
  }
  const token = `#${id}`;
  return withRoot(
    doc,
    updateElement(doc.root, key, (el) => {
      const now = (getAttr(el, 'resp') ?? '').split(/\s+/).filter(Boolean);
      return now.includes(token) ? el : withAttr(el, 'resp', [...now, token].join(' '));
    }),
  );
}

export function dropUnusedProposers(doc: XmlDocument): XmlDocument {
  return statements(doc).reduce((d, el) => {
    const id = getAttr(el, 'xml:id');
    const ours = isOf(id, 'ai') || isOf(id, 'peer');
    return ours && id && !isReferenced(d.root, id) ? pruneHeader(d, el.key) : d;
  }, doc);
}
