/** 내장 연습 자료. samples/의 파일을 그대로 쓴다(교수자가 나누어 줄 수 있는 것과 같은 파일). */
import baseText from '../../samples/기준텍스트.txt?raw';
import source from '../../samples/출처기록.md?raw';
import basic from '../../samples/주석_기본.csv?raw';
import crossing from '../../samples/주석_엇갈림.csv?raw';
import broken from '../../samples/연습_오류한건.xml?raw';
import structureA from '../../samples/구조견본_가.txt?raw';
import structureB from '../../samples/구조견본_나.txt?raw';
import structureC from '../../samples/구조견본_다.txt?raw';
import dialogue from '../../samples/연습_대화.xml?raw';
import schema from '../../samples/스키마표_견본.csv?raw';
import structureD from '../../samples/구조견본_라.txt?raw';
import proposalText from '../../samples/연습_맹자순자.xml?raw';
import proposalTable from '../../samples/스키마표_맹자순자.csv?raw';
import proposalRules from '../../samples/규칙서_맹자순자.md?raw';
import proposalAnswer from '../../samples/AI답_맹자순자.txt?raw';

export const PRACTICE = {
  base: { name: '기준텍스트.txt', text: baseText },
  source: { name: '출처기록.md', text: source },
  basic: { name: '주석_기본.csv', text: basic },
  crossing: { name: '주석_엇갈림.csv', text: crossing },
  broken: { name: '연습_오류한건.xml', text: broken },
} as const;

/** 6주차의 견본 네 편. 갈래의 이름은 학생이 알아보도록 적지 않는다. */
export const STRUCTURE_SAMPLES = [
  { name: '가', text: structureA },
  { name: '나', text: structureB },
  { name: '다', text: structureC },
  { name: '라', text: structureD },
] as const;
export type StructureSample = (typeof STRUCTURE_SAMPLES)[number];

/** 7주차: 다섯 발언으로 묶어 둔 견본 가와, 교안 보충자료의 견본 스키마 표. */
export const SCHEMA_PRACTICE = {
  dialogue: { name: '연습_대화.xml', text: dialogue },
  table: { name: '스키마표_견본.csv', text: schema },
} as const;

/** 10–12주차: 11주차 강의 해설 (7)의 세 문단, 네 범주, 열한 건의 제안. */
export const PROPOSAL_PRACTICE = {
  text: { name: '연습_맹자순자.xml', text: proposalText },
  table: { name: '스키마표_맹자순자.csv', text: proposalTable },
  rulebook: { name: '규칙서_맹자순자.md', text: proposalRules },
  answer: { name: 'AI답_맹자순자.txt', text: proposalAnswer },
} as const;
