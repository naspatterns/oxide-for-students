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
  STARTER_ELEMENTS.find((e) => e.name === name);

export const elementLabel = (name: string): string | undefined =>
  elementInfo(name)?.label ?? OTHER_LABELS[name];

/** 문단 안에 놓이는, 이 앱이 붙이는 요소인가. */
export const isInlineTag = (name: string): boolean => elementInfo(name) !== undefined;

/**
 * 속성 값에는 빈칸을 쓸 수 없다. 꾸짖지 않고 붙여 적는다.
 * TEI의 teidata.enumerated: 빈칸 없는 글자·숫자·부호의 이음.
 */
export const cleanValue = (value: string): string =>
  value.normalize('NFC').replace(/[\s\p{C}\p{Z}]+/gu, '');
