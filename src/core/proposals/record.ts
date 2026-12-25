/** 판정의 기록(CSV)과 요약 한 줄. 형식 명세는 docs/형식/판정기록.md. */
import { formatCsv, parseCsv } from '../annotations/csv.ts';
import { tableLine, type MarkRecord } from '../records/records.ts';
import { CERTS, certLabel } from '../schema-table/marks.ts';
import type { XmlDocument } from '../xml/tree.ts';
import { locate } from './locate.ts';
import {
  countOf,
  fingerprint,
  linesById,
  outcomeOf,
  type Aside,
  type Proposal,
  type Result,
  type Round,
} from './proposal.ts';
import type { Proposer } from './provenance.ts';

export const RECORD_NAMES: Readonly<Record<Proposer, string>> = {
  ai: 'AI판정기록.csv',
  peer: '검토기록.csv',
};
const HEAD = [
  '구획',
  '날짜',
  '서비스와 모델',
  '요청 방식',
  '문단',
  '구절',
  '제안 범주',
  '확신',
  '결정',
  '고친 내용',
  '제안의 이유',
  '판정의 이유',
  '종류',
];

const rowsOf = (r: Round): string[][] =>
  r.proposals.map((p) => [
    r.section,
    r.date,
    r.who,
    r.way,
    p.paragraph,
    p.quote,
    p.category,
    certLabel(p.cert || undefined) ?? '',
    outcomeOf(p),
    p.decision?.changed ?? '',
    p.reason,
    p.decision?.reason ?? '',
    p.kind,
  ]);

const same = (a: readonly string[][], b: readonly string[][]) =>
  JSON.stringify(a.map((r) => r.slice(0, 8))) === JSON.stringify(b.map((r) => r.slice(0, 8)));

/**
 * 이미 있는 파일을 주면 그 안의 다른 기록(다른 문서, 다른 컴퓨터의 것)을 제자리에 그대로 두고,
 * 같은 묶음만 지금의 결정으로 바꾼다.
 */
export function recordCsv(rounds: readonly Round[], existing?: string): string {
  const [head, ...old] = existing ? parseCsv(existing) : [];
  const groups: string[][][] = [];
  if (head?.join() === HEAD.join()) {
    for (const row of old) {
      const last = groups.at(-1);
      if (last?.[0]?.slice(0, 4).join('\u0000') === row.slice(0, 4).join('\u0000')) last.push(row);
      else groups.push([row]);
    }
  }
  const left = rounds.map(rowsOf);
  const out = groups.flatMap((g) => {
    const at = left.findIndex((r) => same(r, g));
    return at < 0 ? g : (left.splice(at, 1)[0] ?? g);
  });
  return formatCsv([HEAD, ...out, ...left.flat()]);
}

const ASIDES: readonly string[] = [
  '이미 표시함',
  '본문에서 찾지 못함',
  '스키마 표에 없는 범주',
  '되풀이된 제안',
] satisfies Aside[];
const RESULTS: readonly string[] = [
  '받아들임',
  '고쳐서 받아들임',
  '받아들이지 않음',
  '보류',
] satisfies Result[];

/** 꺼내 둔 기록 → 제안 묶음. 다른 컴퓨터에서 이어 하거나, 받아들이지 않은 예를 다시 쓸 때. */
export function readRecord(source: string, by: Proposer, doc: XmlDocument): Round[] | null {
  const [head, ...rows] = parseCsv(source);
  if (!head || !['구획', '구절', '제안 범주', '결정'].every((h) => head.includes(h))) return null;
  const at = new Map(head.map((h, i) => [h.trim(), i]));
  const lines = linesById(doc);
  const document = fingerprint(doc);
  const rounds: Round[] = [];
  let last = '';
  for (const row of rows) {
    const get = (name: string) => row[at.get(name) ?? -1] ?? '';
    const who = get('서비스와 모델');
    const id = [get('구획'), get('날짜'), who, get('요청 방식')].join('\u0000');
    if (id !== last) {
      rounds.push({
        id: `기록-${rounds.length + 1}`,
        document,
        section: get('구획'),
        by,
        who,
        way: get('요청 방식'),
        date: get('날짜'),
        proposals: [],
        mine: [],
      });
      last = id;
    }
    const round = rounds.at(-1);
    if (!round) continue;
    const outcome = get('결정');
    const quote = get('구절');
    const inParagraph = [...lines].filter(([, u]) => (u.n ?? '') === get('문단'));
    const found = inParagraph.flatMap(([source, u]) => {
      const range = locate(u.text, quote);
      return range ? [{ source, range }] : [];
    })[0];
    const p: Proposal = {
      id: String(round.proposals.length + 1),
      kind: '빠뜨림',
      paragraph: get('문단'),
      source: found?.source ?? '',
      ...(found ? { range: found.range } : {}),
      quote,
      category: get('제안 범주'),
      cert: CERTS.find((c) => c.label === get('확신'))?.value ?? '',
      reason: get('제안의 이유'),
      ...(ASIDES.includes(outcome)
        ? { aside: outcome as Aside }
        : found
          ? {}
          : { aside: '본문에서 찾지 못함' as const }),
      ...(RESULTS.includes(outcome)
        ? {
            decision: {
              result: outcome as Result,
              reason: get('판정의 이유'),
              changed: get('고친 내용'),
            },
          }
        : {}),
    };
    rounds[rounds.length - 1] = { ...round, proposals: [...round.proposals, p] };
  }
  return rounds;
}

/** 파일에만 있는 묶음을 앞에 이어 둔다. 둘 다 있는 것은 지금 화면의 결정을 따른다. */
export const mergeRounds = (
  fromFile: readonly Round[],
  now: readonly Round[],
): readonly Round[] => [
  ...fromFile.filter((f) => !now.some((r) => same(rowsOf(f), rowsOf(r)))),
  ...now,
];

/** 가져온 뒤에 학생이 손으로 더한 표시의 수. */
export function byHand(round: Round, records: readonly MarkRecord[]): number {
  const known = new Set(
    round.mine.map((m) => `${m.source}/${m.quote}/${m.element}/${m.type ?? ''}`),
  );
  return records.filter(
    (r) =>
      !r.ai &&
      (r.section || '글 전체') === round.section &&
      !known.has(`${r.lineId}/${r.quote}/${r.mark.element}/${r.mark.type ?? ''}`) &&
      // 보류하거나 받아들인 짝의 의견은 손으로 더한 것이 아니다.
      !(round.by === 'peer' && round.proposals.some((p) => p.quote === r.quote && p.decision)),
  ).length;
}

export const SUMMARY_HEAD = [
  '구획',
  '날짜',
  '서비스와 모델',
  '제안',
  '받아들임',
  '고쳐서',
  '받지 않음',
  '보류',
  '찾지 못함',
  '손으로 더함',
];
export const summaryLine = (round: Round, added: number): string =>
  tableLine([
    round.section,
    round.date,
    round.who,
    String(round.proposals.length),
    ...['받아들임', '고쳐서 받아들임', '받아들이지 않음', '보류', '본문에서 찾지 못함'].map((o) =>
      String(countOf(round, o)),
    ),
    String(added),
  ]);
