/** 내장 연습 자료. samples/의 파일을 그대로 쓴다(교수자가 나누어 줄 수 있는 것과 같은 파일). */
import baseText from '../../samples/기준텍스트.txt?raw';
import source from '../../samples/출처기록.md?raw';
import basic from '../../samples/주석_기본.csv?raw';
import crossing from '../../samples/주석_엇갈림.csv?raw';
import broken from '../../samples/연습_오류한건.xml?raw';

export const PRACTICE = {
  base: { name: '기준텍스트.txt', text: baseText },
  source: { name: '출처기록.md', text: source },
  basic: { name: '주석_기본.csv', text: basic },
  crossing: { name: '주석_엇갈림.csv', text: crossing },
  broken: { name: '연습_오류한건.xml', text: broken },
} as const;
