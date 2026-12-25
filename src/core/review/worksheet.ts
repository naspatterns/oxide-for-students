/** 비교 결과를 화면의 말과 활동지 7-2의 글로 옮긴다. */
import { certLabel } from '../schema-table/marks.ts';
import { choiceLabel, rowFor, type SchemaTable } from '../schema-table/table.ts';
import { elementLabel } from '../tei/elements.ts';
import type { SharedMark } from './annotations.ts';
import type { Comparison, Pair, PairKind } from './compare.ts';

export const PAIR_WORDS: Readonly<Record<PairKind, string>> = {
  same: '일치',
  'near-range': '같은 범주, 시작이나 끝이 다름',
  'near-subtype': '같은 범주, 세부 분류가 다름',
  'other-category': '같은 곳, 다른 범주',
  'other-target': '가리킨 단위가 다름',
  'only-mine': '나만 표시함',
  'only-theirs': '짝만 표시함',
};

/** "받는 방식·되물음", "겨냥 → 발언 2 제자" */
export function sharedWords(
  mark: SharedMark,
  table: SchemaTable,
  unitName: (id: string) => string | undefined,
): string {
  const row = rowFor(table, mark);
  const name = row
    ? choiceLabel({
        row,
        type: mark.type,
        ...(mark.subtype ? { subtype: mark.subtype } : {}),
      })
    : [mark.type ?? elementLabel(mark.element) ?? mark.element, mark.subtype]
        .filter(Boolean)
        .join('·');
  return mark.target ? `${name} → ${unitName(mark.target) ?? mark.target}` : name;
}

export interface Review {
  /** 검토받은 단위: "발언 3 스승" */
  readonly unit: string;
  readonly comparison: Comparison;
  readonly mine: readonly SharedMark[];
  readonly theirs: readonly SharedMark[];
  readonly table: SchemaTable;
  readonly unitName: (id: string) => string | undefined;
}

/** 표시 한 건을 한 줄로. 단위 전체에 붙은 것은 구절 대신 단위를 말한다. */
export const markLine = (r: Review, mark: SharedMark | undefined): string => {
  if (!mark) return '표시 없음';
  const cert = mark.cert ? ` (확신 ${certLabel(mark.cert) ?? ''})` : '';
  const quote = mark.range ? ` “${mark.quote.replace(/\s+/g, ' ').trim()}”` : ' (단위 전체)';
  return `${sharedWords(mark, r.table, r.unitName)}${quote}${cert}`;
};
export const pairMarks = (r: Review, p: Pair) => ({
  mine: p.mine === undefined ? undefined : r.mine[p.mine],
  theirs: p.theirs === undefined ? undefined : r.theirs[p.theirs],
});

const cell = (value: string) => value.replace(/\s+/g, ' ').trim().replaceAll('|', '\\|');

/** 활동지 7-2의 다섯 항목을 채운 마크다운 표. */
export function worksheet(r: Review, answers: { vague: string; added: string }): string {
  const others = r.comparison.pairs
    .filter((p) => p.kind !== 'same')
    .map((p, i) => {
      const { mine, theirs } = pairMarks(r, p);
      return `${i + 1}) ${PAIR_WORDS[p.kind]} / 나: ${markLine(r, mine)} / 짝: ${markLine(r, theirs)}`;
    });
  const rows = [
    ['짝이 인코딩한 문단의 번호', r.unit],
    ['짝과 나의 표시가 일치한 구절의 수', String(r.comparison.same)],
    ['일치하지 않은 구절과 각자의 표시', others.map(cell).join('<br>') || '없음'],
    ['규칙서의 어느 대목이 모호하였는가', cell(answers.vague)],
    ['규칙서에 더하거나 고친 문장', cell(answers.added)],
  ];
  return `| 물음 | 나의 답 |\n| --- | --- |\n${rows.map((x) => `| ${x.join(' | ')} |`).join('\n')}\n`;
}
