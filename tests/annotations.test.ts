import { describe, expect, it } from 'vitest';
import { anchorAll } from '../src/core/annotations/anchor.ts';
import { ANSWERS, preview, resolve, type Span } from '../src/core/annotations/conflicts.ts';
import { formatCsv, parseCsv } from '../src/core/annotations/csv.ts';
import { readAnnotations } from '../src/core/annotations/read.ts';
import type { Annotation } from '../src/core/annotations/types.ts';
import { parseBaseText } from '../src/core/base/baseText.ts';
import { mappedSpans, startMapping } from '../src/core/mapping/mapping.ts';
import { sample } from './helpers/index.ts';

const read = (name: string): readonly Annotation[] => {
  const file = readAnnotations(sample(name));
  if (!file.ok) throw new Error(file.message);
  return file.annotations;
};
const base = parseBaseText(sample('기준텍스트.txt'));
const quoteAt = (b: typeof base, r: { unit: number; start: number; end: number }) =>
  b.units[r.unit]!.text.slice(r.start, r.end);
const make = (quote: string, start: number, more: Partial<Annotation> = {}): Annotation => ({
  id: 'a1',
  start,
  end: start + Array.from(quote).length,
  quote,
  color: '노랑',
  memo: '',
  author: '',
  time: '',
  ...more,
});

describe('주석 파일 읽기', () => {
  it('CSV와 JSON이 같은 주석이 된다', () => {
    const csv = read('주석_기본.csv');
    const json = read('주석_기본.json').map(({ prefix: _p, suffix: _s, ...rest }) => rest);
    expect(json).toEqual(csv);
    expect(csv).toHaveLength(10);
  });

  it('CSV의 위치는 1부터, 끝을 포함한다', () => {
    const [first] = read('주석_기본.csv');
    expect([first!.start, first!.end]).toEqual([27, 46]);
    expect(base.points.slice(27, 46).join('')).toBe(first!.quote);
  });

  it('따옴표·쉼표·줄바꿈이 든 칸, 열의 차례, 쌍반점 구분', () => {
    const rows = [
      ['본문', '색'],
      ['"가", 나\n다', 'yellow'],
    ];
    expect(parseCsv(formatCsv(rows))).toEqual(rows);
    const file = readAnnotations('색;본문;끝;시작\n분홍색;사람은;3;1\n');
    expect(file).toMatchObject({ ok: true, annotations: [{ color: '분홍', start: 0, end: 3 }] });
  });

  it('읽을 수 없는 파일에는 무엇을 찾았는지 말한다', () => {
    expect(readAnnotations('가,나\n1,2')).toMatchObject({ ok: false });
    expect(readAnnotations('{"a":')).toMatchObject({ ok: false });
    expect(readAnnotations('{"a":1}')).toMatchObject({ ok: false });
    expect(readAnnotations('')).toMatchObject({ ok: false });
  });
});

describe('자리 확인', () => {
  it('견본 주석은 모두 적힌 자리 그대로다', () => {
    for (const x of anchorAll(base, read('주석_기본.csv'))) {
      expect(x.status).toBe('exact');
      expect(quoteAt(base, x.ranges[0]!)).toBe(x.annotation.quote);
    }
  });

  it('위치가 밀린 주석은 본문으로 다시 찾고, 없는 구절은 못 찾았다고 한다', () => {
    const result = anchorAll(base, read('주석_어긋난위치.csv'));
    expect(result.map((x) => x.status)).toEqual([...Array(10).fill('moved'), 'missing']);
    expect(new Set(result.slice(0, 10).map((x) => x.shift))).toEqual(new Set([-9]));
    // 세 번 나오는 "사관"도 제자리(셋째 문단의 첫 번째)를 찾는다.
    const good = anchorAll(base, read('주석_기본.csv'));
    expect(result[7]!.ranges).toEqual(good[7]!.ranges);
  });

  it('번호와 제목이 있는 기준 텍스트에서도 같은 구절을 찾는다', () => {
    const numbered = parseBaseText(sample('기준텍스트_번호있음.txt'));
    for (const x of anchorAll(numbered, read('주석_기본.json'))) {
      expect(quoteAt(numbered, x.ranges[0]!)).toBe(x.annotation.quote);
      expect(x.ranges[0]!.unit).toBeGreaterThan(0);
    }
  });

  it('여러 번 나오는 말은 JSON의 앞뒤 글로 가린다', () => {
    const b = parseBaseText('왕이 말했다. 왕이 웃었다. 왕이 갔다.');
    const [x] = anchorAll(b, [make('왕이', 100, { prefix: '말했다. ', suffix: ' 웃었다' })]);
    expect(x!.ranges[0]!.start).toBe(8);
  });

  it('NFD로 적힌 글과 그림 글자: 순번은 코드 포인트로 센다', () => {
    const nfd = '각주 😀 기억'.normalize('NFD');
    const b = parseBaseText(nfd);
    const at = Array.from(nfd).indexOf('기억'.normalize('NFD')[0]!, 4);
    const [x, y] = anchorAll(b, [
      make('기억'.normalize('NFD'), at),
      make('기억', 0, { id: 'a2', end: 2 }),
    ]);
    expect(x!.status).toBe('exact');
    expect(quoteAt(b, x!.ranges[0]!)).toBe('기억');
    expect(quoteAt(b, y!.ranges[0]!)).toBe('기억');
  });
});

describe('엇갈린 구간', () => {
  const spansOf = (name: string) => {
    const list = read(name);
    const mapping = startMapping(list);
    const rows = Object.fromEntries(
      Object.entries(mapping.rows).map(([k, r]) => [k, { ...r, choice: { element: 'term' } }]),
    );
    return mappedSpans({ ...mapping, rows }, anchorAll(base, list));
  };

  it('온전히 품는 구간은 묻지 않는다', () => {
    expect(resolve(spansOf('주석_기본.csv'), []).question).toBeUndefined();
  });

  it('견본: 문단을 걸침, 엇갈림, 같은 구간을 하나씩 묻고 되돌릴 수 있다', () => {
    const spans = spansOf('주석_엇갈림.csv');
    const kinds = [];
    const answers: Parameters<typeof resolve>[1][number][] = [];
    for (let r = resolve(spans, answers); r.question; r = resolve(spans, answers)) {
      kinds.push(r.question.kind);
      answers.push(ANSWERS[r.question.kind][0]!);
    }
    expect(kinds).toEqual(['paragraph', 'crossing', 'same']);
    expect(resolve(spans, answers.slice(0, 1)).question?.kind).toBe('crossing');
  });

  it('어떤 답을 골라도 끝이 나고, 남은 구간은 서로 품거나 떨어져 있다', () => {
    let seed = 7;
    const random = (n: number) => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
    for (let round = 0; round < 300; round++) {
      const spans: Span[] = Array.from({ length: 7 }, (_, i) => {
        const start = random(20);
        const id = `x${i}`;
        return { id, annotationId: id, unit: 0, start, end: start + 1 + random(8), depth: 0 };
      });
      const answers: Parameters<typeof resolve>[1][number][] = [];
      let r = resolve(spans, answers);
      while (r.question) {
        const options = ANSWERS[r.question.kind];
        const choice = options[random(options.length)]!;
        expect(preview(r.question, choice).every((s) => s.start < s.end)).toBe(true);
        answers.push(choice);
        expect(answers.length).toBeLessThan(400);
        r = resolve(spans, answers);
      }
      for (const a of r.spans)
        for (const b of r.spans)
          expect(a.start < b.start && b.start < a.end && a.end < b.end).toBe(false);
    }
  });
});
