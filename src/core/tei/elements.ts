/** 처음 메뉴에 놓이는 일곱 요소. 설명은 5주차 교안 강의 해설 (4)의 표를 따른다. */
export interface ElementInfo {
  readonly name: string;
  readonly label: string;
  readonly description: string;
  /** type 값을 적는 칸의 안내. */
  readonly typeHint: string;
}

export const STARTER_ELEMENTS: readonly ElementInfo[] = [
  {
    name: 'persName',
    label: '인물의 이름',
    description: '글에 나오거나 언급되는 사람의 이름',
    typeHint: '비워 두어도 됩니다',
  },
  {
    name: 'placeName',
    label: '장소의 이름',
    description: '지명, 나라, 건물처럼 곳을 가리키는 이름',
    typeHint: '비워 두어도 됩니다',
  },
  {
    name: 'title',
    label: '저작의 제목',
    description: '글에서 언급되는 책이나 글의 제목',
    typeHint: '비워 두어도 됩니다',
  },
  {
    name: 'term',
    label: '전문 용어, 개념어',
    description: '뜻을 따져 보아야 하는 말, 핵심 개념',
    typeHint: '비워 두어도 됩니다',
  },
  {
    name: 'quote',
    label: '인용',
    description: '다른 글에서 가져온 말',
    typeHint: '비워 두어도 됩니다',
  },
  {
    name: 'seg',
    label: '그 밖의 구간',
    description: '내가 이름을 붙이는 구간. 무엇인지는 type 값으로 적는다',
    typeHint: '내 범주의 이름을 적습니다',
  },
  {
    name: 'note',
    label: '메모',
    description: '포스트잇처럼 이 구간에 덧붙이는 나의 말',
    typeHint: '비워 두어도 됩니다',
  },
];

/** 스키마 표에서만 더 고를 수 있는, 구절에 붙이는 요소. */
export const MORE_ELEMENTS: readonly ElementInfo[] = [
  {
    name: 'rs',
    label: '가리키는 말',
    description: '이름은 아니지만 사람이나 책을 가리키는 말. 예: 그 노인',
    typeHint: '비워 두어도 됩니다',
  },
  {
    name: 'orgName',
    label: '단체의 이름',
    description: '학파, 기관, 모임의 이름',
    typeHint: '비워 두어도 됩니다',
  },
  {
    name: 'date',
    label: '때',
    description: '날짜, 연도, 시기를 나타내는 말',
    typeHint: '비워 두어도 됩니다',
  },
  {
    name: 'said',
    label: '전하는 말',
    description: '글 속에서 누군가 한 말이나 생각',
    typeHint: '',
  },
];

/** 스키마 표에서 범주를 붙일 수 있는 단위. 6주차에 만든 구조에 붙는다. */
export const UNIT_ELEMENTS: readonly ElementInfo[] = [
  { name: 'sp', label: '발언', description: '발언 하나 전체', typeHint: '' },
  { name: 'div', label: '묶음', description: '절, 조목 같은 묶음 하나 전체', typeHint: '' },
  { name: 'p', label: '문단', description: '문단 하나 전체', typeHint: '' },
];

const OTHER_LABELS: Readonly<Record<string, string>> = {
  TEI: '문서 전체',
  teiHeader: '헤더',
  text: '본문 전체',
  body: '본문',
  div: '묶음',
  p: '문단',
  head: '제목',
  sp: '발언',
  speaker: '화자 이름',
};

export const elementInfo = (name: string): ElementInfo | undefined =>
  STARTER_ELEMENTS.find((e) => e.name === name) ?? MORE_ELEMENTS.find((e) => e.name === name);

export const elementLabel = (name: string): string | undefined =>
  elementInfo(name)?.label ?? OTHER_LABELS[name];

export const isUnitElement = (name: string): boolean => UNIT_ELEMENTS.some((e) => e.name === name);

/**
 * 범주를 type이 아니라 ana에 적는 요소. sp, p, said에는 type을 쓸 수 없고,
 * div의 type에는 이미 구조의 이름(조목)이 적힌다.
 */
export const usesAna = (name: string): boolean => isUnitElement(name) || name === 'said';

/** 문단 안에 놓이는, 이 앱이 붙이는 요소인가. */
export const isInlineTag = (name: string): boolean => elementInfo(name) !== undefined;

/**
 * 속성 값에는 빈칸을 쓸 수 없다. 꾸짖지 않고 붙여 적는다.
 * TEI의 teidata.enumerated: 빈칸 없는 글자·숫자·부호의 이음.
 */
export const cleanValue = (value: string): string =>
  value.normalize('NFC').replace(/[\s\p{C}\p{Z}]+/gu, '');

/** ref로 전거 항목을 가리킬 수 있는 요소. 나머지에는 식별자를 적을 자리가 TEI에 없다. */
const REFERABLE = new Set(['persName', 'placeName', 'orgName', 'title', 'term', 'rs', 'date']);
export const canLink = (name: string): boolean => REFERABLE.has(name);
