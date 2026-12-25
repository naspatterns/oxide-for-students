/** 구조 메뉴가 쓰는 말. */
import type { UnitKind } from '../core/structure/kinds.ts';
import type { JoinHow, Refusal } from '../core/structure/structure.ts';

export const ACTIONS: Readonly<Record<UnitKind, string>> = {
  speech: '발언으로 묶기',
  section: '한데 묶기',
  title: '제목으로 삼기',
  gloss: '주석 한 단위로 묶기',
  quote: '본문 구절로 바꾸기',
  saying: '조목으로 묶기',
  footnote: '각주로 옮기기',
  paragraph: '문단으로 나누기',
};

export const REASONS: Readonly<Record<Refusal, string>> = {
  empty: '이 구간에는 묶을 줄이 없습니다. 본문의 줄을 다시 골라 보세요.',
  already: '이미 그렇게 되어 있습니다. 줄의 일부를 고르거나 다른 단위를 골라 보세요.',
  'in-speech': '발언의 안쪽에는 제목을 둘 수 없습니다. 발언을 먼저 풀면 제목으로 삼을 수 있습니다.',
  'holds-division':
    '고른 구간에 묶음이 들어 있어 발언 하나로 감쌀 수 없습니다. 묶음의 안쪽에서 고르거나, 묶음을 먼저 풀어 보세요.',
  'no-place': '이 줄보다 앞에 각주를 달 문단이 없습니다. 본문 뒤에 놓인 각주 줄을 골라 주세요.',
  'only-line': '이 줄만으로는 만들 수 없습니다. 이어지는 줄까지 함께 골라 보세요.',
};

export const JOINS: Readonly<Record<JoinHow, string>> = {
  merge: '앞 문단과 합치기',
  'into-speech': '앞 발언에 이어 넣기',
  'into-division': '앞 묶음에 이어 넣기',
};
