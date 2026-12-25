/** [화면 7-3] 두 사람의 표시를 나란히. 일치한 구절의 수가 먼저 나온다. */
import { useMemo, useState } from 'react';
import { applyMarks, type SharedMark } from '../core/review/annotations.ts';
import { openRequest, targetUnit, type Bundle } from '../core/review/bundle.ts';
import { compareMarks, isNear, type Pair } from '../core/review/compare.ts';
import {
  markLine,
  PAIR_WORDS,
  pairMarks,
  worksheet,
  type Review,
} from '../core/review/worksheet.ts';
import { unitList } from '../core/schema-table/marks.ts';
import type { SchemaTable } from '../core/schema-table/table.ts';
import { copyText, download, nameFrom } from '../platform/files.ts';
import { loadAnswers, saveAnswers, type Answers } from '../platform/storage.ts';
import { Reader } from './Reader.tsx';
import { toneKey } from './tones.ts';

export interface CompareData {
  readonly request: Bundle;
  readonly mine: readonly SharedMark[];
  readonly theirs: readonly SharedMark[];
  /** 자리가 맞지 않아 읽지 못한 짝의 표시. */
  readonly skipped: number;
  /** 짝의 이름이나 별명. */
  readonly partner: string;
  readonly table: SchemaTable;
}
interface Props {
  readonly data: CompareData;
  readonly backLabel: string;
  readonly onBack: () => void;
  readonly onSay: (words: string) => void;
}

const tone = (p: Pair) => (p.kind === 'same' ? 'same' : isNear(p.kind) ? 'near' : 'differ');
const pairId = (p: Pair) => `${p.mine ?? ''}/${p.theirs ?? ''}`;

export function CompareScreen({ data, ...props }: Props) {
  const { request, mine, theirs, table } = data;
  const [answers, setAnswers] = useState(() => loadAnswers(request.id));
  const answer = (next: Answers) => {
    setAnswers(next);
    saveAnswers(request.id, next);
  };
  const [chosen, setChosen] = useState<string>();
  const partner = data.partner || '짝';

  const view = useMemo(() => {
    const blank = openRequest(request);
    const target = targetUnit(request);
    if (!blank || !target) return undefined;
    const order = [target.id, ...target.lines.map((l) => l.id)];
    const comparison = compareMarks(mine, theirs, table, order);
    const sides = [mine, theirs].map((marks, side) => {
      const { doc, keys } = applyMarks(blank, marks);
      const tones = new Map<string, string>();
      const pairOf = new Map<number, string>();
      const keyOf = new Map<string, number>();
      for (const p of comparison.pairs) {
        const i = side === 0 ? p.mine : p.theirs;
        const mark = i === undefined ? undefined : marks[i];
        const key = i === undefined ? undefined : keys[i];
        if (!mark || key === undefined) continue;
        tones.set(
          toneKey({ key, scope: mark.range ? 'span' : 'unit', kind: mark.kind }),
          `tone-${tone(p)}`,
        );
        pairOf.set(key, pairId(p));
        keyOf.set(pairId(p), key);
      }
      const only = unitList(doc).find((u) => u.id === target.id)?.key;
      return { doc, tones, pairOf, keyOf, only };
    });
    const names = new Map(request.units.map((u) => [u.id, u.label]));
    const review: Review = {
      unit: target.label,
      comparison,
      mine,
      theirs,
      table,
      unitName: (id) => names.get(id),
    };
    return { sides, review };
  }, [request, mine, theirs, table]);
  if (!view) return null;
  const { sides, review } = view;
  const { pairs, same, near, differ } = review.comparison;
  const text = () => worksheet(review, answers);

  const group = (which: string, title: string, note: string) => {
    const list = pairs.filter((p) => tone(p) === which);
    if (list.length === 0) return null;
    return (
      <section className={`pairs ${which}`} aria-label={title}>
        <h2>
          {title} {list.length}곳
        </h2>
        <p className="hint">{note}</p>
        <ul>
          {list.map((p) => {
            const m = pairMarks(review, p);
            return (
              <li key={pairId(p)}>
                <button
                  type="button"
                  aria-pressed={chosen === pairId(p)}
                  onClick={() => setChosen(pairId(p))}
                >
                  {p.kind === 'same' ? (
                    markLine(review, m.mine)
                  ) : (
                    <>
                      <b>{PAIR_WORDS[p.kind]}</b>
                      <span>나: {markLine(review, m.mine)}</span>
                      <span>
                        {partner}: {markLine(review, m.theirs)}
                      </span>
                    </>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    );
  };

  return (
    <main className="compare">
      <button type="button" className="quiet" onClick={props.onBack}>
        ← {props.backLabel}
      </button>
      <h1>두 사람의 표시 견주기: {review.unit}</h1>
      <p className="agreed" role="status">
        일치한 구절 <b>{same}곳</b>
      </p>
      <p>
        {same > 0
          ? '그만큼은 나의 기준이 글만으로 다른 사람에게 전달되었습니다.'
          : '아직 일치한 곳은 없습니다. 규칙서에 한 줄을 더할 자리를 찾았습니다.'}{' '}
        거의 일치 {near}곳, 다르게 본 곳 {differ}곳.
      </p>
      {data.skipped > 0 && (
        <p className="hint">
          본문의 자리가 맞지 않아 견주지 못한 {partner}의 표시가 {data.skipped}건 있습니다.
        </p>
      )}
      <div className="two-readers">
        {sides.map((side, i) => (
          <section key={i} aria-label={i === 0 ? '나의 표시' : `${partner}의 표시`}>
            <h2>
              {i === 0 ? '나' : partner} <small>{(i === 0 ? mine : theirs).length}건</small>
            </h2>
            <Reader
              doc={side.doc}
              labels
              selected={chosen === undefined ? undefined : side.keyOf.get(chosen)}
              picked={[]}
              problems={new Set()}
              tones={side.tones}
              {...(side.only === undefined ? {} : { only: side.only })}
              onSelect={(key) => setChosen(key === undefined ? undefined : side.pairOf.get(key))}
              onPick={() => undefined}
            />
          </section>
        ))}
      </div>
      <p className="legend">
        <span className="tone-same">일치</span> <span className="tone-near">거의 일치</span>{' '}
        <span className="tone-differ">다르게 봄</span>
      </p>
      {group('same', '일치', '같은 자리에 같은 범주, 같은 세부 분류를 붙인 곳입니다.')}
      {group(
        'near',
        '거의 일치',
        '범주는 같고 시작이나 끝, 또는 세부 분류가 다른 곳입니다. 규칙서의 “구간의 범위”를 살펴보세요.',
      )}
      {group(
        'differ',
        '다르게 본 곳',
        '규칙서의 어느 대목이 두 가지로 읽혔는지 하나씩 살펴보세요. 한 줄을 더할 자리입니다.',
      )}
      <section className="worksheet" aria-label="활동지 7-2">
        <h2>활동지 7-2에 적을 것</h2>
        <p className="hint">번호, 일치한 수, 일치하지 않은 구절은 이미 채워져 있습니다.</p>
        <div className="field">
          <label htmlFor="vague">규칙서의 어느 대목이 모호하였는가</label>
          <textarea
            id="vague"
            rows={2}
            value={answers.vague}
            onChange={(e) => answer({ ...answers, vague: e.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor="added">규칙서에 더하거나 고친 문장</label>
          <textarea
            id="added"
            rows={2}
            value={answers.added}
            onChange={(e) => answer({ ...answers, added: e.target.value })}
          />
        </div>
        <div className="step-actions">
          <button
            type="button"
            className="primary"
            onClick={() =>
              void copyText(text()).then((ok) =>
                props.onSay(
                  ok
                    ? '활동지를 복사했습니다. 활동지나 작업 일지에 붙여 넣으세요.'
                    : '복사하지 못했습니다. 파일로 내려받아 주세요.',
                ),
              )
            }
          >
            활동지 복사
          </button>
          <button
            type="button"
            onClick={() =>
              download(
                `활동지7-2_${nameFrom(request.document.title)}_${nameFrom(review.unit)}.md`,
                text(),
                'text/markdown',
              )
            }
          >
            파일로 내려받기
          </button>
        </div>
      </section>
    </main>
  );
}
