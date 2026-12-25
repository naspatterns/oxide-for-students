/** 갈래와 그 단위. 설명은 6주차 교안 강의 해설 (2)의 표를 따른다. */
import { getAttr, isElement, type XmlElement } from '../xml/tree.ts';
import { unitsOf } from '../tei/units.ts';
import { descendants, type XmlDocument } from '../xml/tree.ts';
import { flat } from './blocks.ts';

export type UnitKind =
  'speech' | 'section' | 'title' | 'gloss' | 'saying' | 'footnote' | 'quote' | 'paragraph';
export type Genre = 'dialogue' | 'paper' | 'commentary' | 'sayings' | 'other';

export interface KindInfo {
  readonly kind: UnitKind;
  readonly label: string;
  readonly element: string;
  readonly description: string;
}
const SPEECH: KindInfo = {
  kind: 'speech',
  label: '발언',
  element: 'sp',
  description: '한 사람이 이어서 한 말. 길면 여러 문단이 들어간다',
};
const SECTION: KindInfo = {
  kind: 'section',
  label: '절',
  element: 'div',
  description: '제목과 그에 딸린 문단들을 한데 묶는다',
};
const TITLE: KindInfo = {
  kind: 'title',
  label: '절의 제목',
  element: 'head',
  description: '이 줄을 제목으로 삼아 여기부터 한 절로 묶는다',
};
const PARAGRAPH: KindInfo = {
  kind: 'paragraph',
  label: '문단',
  element: 'p',
  description: '줄의 일부를 골라 따로 한 문단으로 나눈다',
};
const FOOTNOTE: KindInfo = {
  kind: 'footnote',
  label: '각주',
  element: 'note',
  description: '따로 떨어진 각주를 본문의 제자리로 옮긴다',
};
const GLOSS: KindInfo = {
  kind: 'gloss',
  label: '주석 한 단위',
  element: 'div',
  description: '풀이의 대상이 되는 본문과 그 풀이를 한데 묶는다',
};
const QUOTE: KindInfo = {
  kind: 'quote',
  label: '본문 구절',
  element: 'quote',
  description: '풀이의 대상이 되는 본문',
};
const SAYING: KindInfo = {
  kind: 'saying',
  label: '조목',
  element: 'div',
  description: '서로 독립된 짧은 글 하나',
};

export const KINDS: readonly KindInfo[] = [
  SPEECH,
  SECTION,
  TITLE,
  GLOSS,
  QUOTE,
  SAYING,
  FOOTNOTE,
  PARAGRAPH,
];
export const kindInfo = (kind: UnitKind): KindInfo =>
  KINDS.find((k) => k.kind === kind) ?? PARAGRAPH;

export const GENRES: readonly {
  readonly genre: Genre;
  readonly label: string;
  readonly units: readonly KindInfo[];
}[] = [
  { genre: 'dialogue', label: '대화', units: [SPEECH, PARAGRAPH] },
  { genre: 'paper', label: '논문', units: [TITLE, SECTION, FOOTNOTE, PARAGRAPH] },
  { genre: 'commentary', label: '주석', units: [GLOSS, QUOTE, PARAGRAPH] },
  { genre: 'sayings', label: '어록·잠언', units: [SAYING, PARAGRAPH] },
  {
    genre: 'other',
    label: '그 밖의 글',
    units: [
      { ...SECTION, label: '묶음', description: '이어지는 문단들을 한데 묶는다' },
      TITLE,
      PARAGRAPH,
    ],
  },
];

export const SAYING_TYPE = '조목';

/** 묶음이 무엇인지는 그 모양에서 읽는다. group은 이름도 제목도 없는 묶음이다. */
export function divisionKind(el: XmlElement): 'saying' | 'section' | 'gloss' | 'group' | 'named' {
  const type = getAttr(el, 'type');
  if (type === SAYING_TYPE) return 'saying';
  if (type) return 'named';
  const first = flat(el.children).find((c) => isElement(c));
  if (isElement(first, 'head')) return 'section';
  return isElement(first, 'quote') ? 'gloss' : 'group';
}

/** 메뉴를 처음 열 때의 갈래: 문서에 이미 만들어 둔 단위에서 읽는다. */
export function genreInUse(doc: XmlDocument): Genre | undefined {
  const text = doc.root.children.find((c) => isElement(c, 'text'));
  if (!isElement(text) || unitsOf(doc).length === 0) return undefined;
  for (const el of descendants(text)) {
    if (el.name === 'sp') return 'dialogue';
    if (el.name !== 'div') continue;
    const kind = divisionKind(el);
    if (kind === 'saying') return 'sayings';
    if (kind === 'gloss') return 'commentary';
    if (kind === 'section' && getAttr(el, 'xml:id')) return 'paper';
  }
  return undefined;
}
