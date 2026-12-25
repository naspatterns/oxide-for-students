/** 헤더 보기의 칸 ↔ teiHeader. 이 칸들이 아닌 것은 건드리지 않는다. */
import {
  childElement,
  element,
  getAttr,
  isElement,
  withChildren,
  withRoot,
  type XmlDocument,
  type XmlElement,
  type XmlNode,
} from '../xml/tree.ts';
import { fullText } from './units.ts';

export interface HeaderFields {
  readonly title: string;
  readonly author: string;
  readonly translator: string;
  readonly publisher: string;
  readonly date: string;
  readonly edition: string;
  readonly scope: string;
  readonly method: string;
  readonly unit: string;
  readonly footnotes: string;
  readonly checked: string;
  readonly rights: string;
  readonly later: string;
}
export type HeaderKey = keyof HeaderFields;

export const EMPTY_HEADER: HeaderFields = {
  title: '',
  author: '',
  translator: '',
  publisher: '',
  date: '',
  edition: '',
  scope: '',
  method: '',
  unit: '',
  footnotes: '',
  checked: '',
  rights: '',
  later: '',
};

export const HEADER_LABELS: Readonly<Record<HeaderKey, string>> = {
  title: '제목',
  author: '저자',
  translator: '번역자',
  publisher: '출판사',
  date: '출판 연도',
  edition: '판',
  scope: '대상 범위',
  method: '확보 방법',
  unit: '번호를 부여한 단위',
  footnotes: '각주의 처리',
  checked: '원본과 대조한 위치',
  rights: '권리의 상태',
  later: '확정 이후에 발견한 사항',
};

const TRANSLATOR = '번역자';
/** 출처(bibl) 안의 note로 적는 칸. type 값에는 빈칸을 쓸 수 없다. */
const NOTE_TYPES: Readonly<Partial<Record<HeaderKey, string>>> = {
  method: '확보방법',
  unit: '번호단위',
  footnotes: '각주처리',
  checked: '대조한위치',
  rights: '권리상태',
  later: '확정이후',
};
/** bibl 안의 차례. */
const BIBL_ELEMENTS: readonly (readonly [HeaderKey, string])[] = [
  ['title', 'title'],
  ['author', 'author'],
  ['translator', 'editor'],
  ['edition', 'edition'],
  ['publisher', 'publisher'],
  ['date', 'date'],
  ['scope', 'biblScope'],
];

type Match = (el: XmlElement) => boolean;
const matcher = (name: string): Match => {
  if (name !== 'editor') return (el) => el.name === name;
  return (el) => el.name === name && getAttr(el, 'role') === TRANSLATOR;
};
const noteMatcher =
  (type: string): Match =>
  (el) =>
    el.name === 'note' && getAttr(el, 'type') === type;

const valueOf = (parent: XmlElement | undefined, match: Match): string => {
  const found = parent?.children.find((c) => isElement(c) && match(c));
  return found ? fullText(found).replace(/\s+/g, ' ').trim() : '';
};

/** 값을 적는다. 비우면 요소를 뺀다. 이미 있으면 제자리에서 고친다. */
function put(parent: XmlElement, match: Match, value: string, make: () => XmlElement): XmlElement {
  const index = parent.children.findIndex((c) => isElement(c) && match(c));
  const old = parent.children[index];
  if (isElement(old)) {
    if (value === '') return withChildren(parent, parent.children.toSpliced(index, 1));
    if (valueOf(parent, match) === value) return parent;
    return withChildren(parent, parent.children.with(index, setText(old, value)));
  }
  return value === '' ? parent : withChildren(parent, [...parent.children, setText(make(), value)]);
}

const setText = (el: XmlElement, value: string): XmlElement =>
  withChildren(el, element('x', {}, [value]).children);

const parts = (doc: XmlDocument) => {
  const header = childElement(doc.root, 'teiHeader');
  const fileDesc = childElement(header, 'fileDesc');
  const sourceDesc = childElement(fileDesc, 'sourceDesc');
  return {
    header,
    fileDesc,
    titleStmt: childElement(fileDesc, 'titleStmt'),
    sourceDesc,
    bibl: childElement(sourceDesc, 'bibl'),
  };
};

export function readHeader(doc: XmlDocument): HeaderFields {
  const { titleStmt, bibl } = parts(doc);
  const out: Record<HeaderKey, string> = { ...EMPTY_HEADER };
  for (const [key, name] of BIBL_ELEMENTS) {
    const inTitle = ['title', 'author', 'editor'].includes(name);
    out[key] = (inTitle && valueOf(titleStmt, matcher(name))) || valueOf(bibl, matcher(name));
  }
  for (const [key, type] of Object.entries(NOTE_TYPES)) {
    out[key as HeaderKey] = valueOf(bibl, noteMatcher(type));
  }
  return out;
}

export const UNTITLED = '제목 없음';

export function writeHeader(doc: XmlDocument, fields: HeaderFields): XmlDocument {
  const value = (key: HeaderKey) => fields[key].normalize('NFC').replace(/\s+/g, ' ').trim();
  const before = readHeader(doc);
  const old = parts(doc);

  let titleStmt = old.titleStmt ?? element('titleStmt');
  titleStmt = put(titleStmt, matcher('title'), value('title') || UNTITLED, () => element('title'));
  titleStmt = put(titleStmt, matcher('author'), value('author'), () => element('author'));
  titleStmt = put(titleStmt, matcher('editor'), value('translator'), () =>
    element('editor', { role: TRANSLATOR }),
  );

  const known = [...BIBL_ELEMENTS.map(([key]) => key), ...(Object.keys(NOTE_TYPES) as HeaderKey[])];
  const same = known.every((key) => before[key] === value(key));
  let sourceDesc = old.sourceDesc ?? element('sourceDesc', {}, [element('p', {}, ['기록 없음'])]);
  if (!same || !old.sourceDesc) {
    let bibl = old.bibl ?? element('bibl');
    // 문서의 제목과 원전의 제목이 달랐다면 원전의 제목은 그대로 둔다.
    const oldTitle = valueOf(old.bibl, matcher('title'));
    const keepTitle = oldTitle !== '' && oldTitle !== before.title;
    for (const [key, name] of BIBL_ELEMENTS) {
      if (key === 'title' && keepTitle) continue;
      bibl = put(bibl, matcher(name), value(key), () =>
        element(name, name === 'editor' ? { role: TRANSLATOR } : {}),
      );
    }
    for (const [key, type] of Object.entries(NOTE_TYPES)) {
      bibl = put(bibl, noteMatcher(type), value(key as HeaderKey), () => element('note', { type }));
    }
    if (bibl.children.length === 0)
      bibl = put(bibl, matcher('title'), UNTITLED, () => element('title'));
    if (old.bibl) {
      const next = bibl;
      sourceDesc = withChildren(
        sourceDesc,
        sourceDesc.children.map((c): XmlNode => (c.key === next.key ? next : c)),
      );
    } else {
      // p로만 적힌 출처는 bibl과 나란히 둘 수 없으므로 bibl 안의 note로 옮긴다.
      const written =
        old.sourceDesc?.children.filter((c) => isElement(c, 'p')).map((c) => fullText(c)) ?? [];
      const others = old.sourceDesc?.children.filter((c) => !isElement(c, 'p')) ?? [];
      for (const w of written) {
        if (w.trim())
          bibl = withChildren(bibl, [
            ...bibl.children,
            element('note', { type: '원래기록' }, [w.trim()]),
          ]);
      }
      sourceDesc = withChildren(sourceDesc, [bibl, ...others]);
    }
  }

  const publicationStmt =
    childElement(old.fileDesc, 'publicationStmt') ??
    element('publicationStmt', {}, [element('p', {}, ['출판하지 않은 개인 연구 자료'])]);

  const middle = (old.fileDesc?.children ?? []).filter(
    (c) => !isElement(c) || !['titleStmt', 'publicationStmt', 'sourceDesc'].includes(c.name),
  );
  const early: readonly XmlNode[] = middle.filter(
    (c) => isElement(c, 'editionStmt') || isElement(c, 'extent'),
  );
  const late = middle.filter((c) => !early.includes(c));
  const fileDesc = withChildren(old.fileDesc ?? element('fileDesc'), [
    titleStmt,
    ...early,
    publicationStmt,
    ...late,
    sourceDesc,
  ]);
  const replaceOrPrepend = (parent: XmlElement, child: XmlElement, name: string): XmlElement => {
    const rest: XmlNode[] = parent.children.filter((c) => !isElement(c, name));
    return withChildren(parent, [child, ...rest]);
  };
  const header = replaceOrPrepend(old.header ?? element('teiHeader'), fileDesc, 'fileDesc');
  return withRoot(doc, replaceOrPrepend(doc.root, header, 'teiHeader'));
}
