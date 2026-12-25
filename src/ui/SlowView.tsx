/** [화면 5-1] 천천히 보기: 주석 한 건이 태그 한 쌍이 되기까지 다섯 단계. */
import { useState } from 'react';
import type { Anchored } from '../core/annotations/anchor.ts';
import { toSpans } from '../core/annotations/conflicts.ts';
import type { BaseText } from '../core/base/baseText.ts';
import {
  colorOf,
  convert,
  isComplete,
  type Choice,
  type Mapping,
} from '../core/mapping/mapping.ts';
import { cleanValue } from '../core/tei/elements.ts';
import { EMPTY_HEADER } from '../core/tei/header.ts';
import { createSkeleton } from '../core/tei/skeleton.ts';
import { serialize } from '../core/xml/serialize.ts';
import { descendants, getAttr } from '../core/xml/tree.ts';
import { CardLink } from './CardLink.tsx';
import { ElementList, TypeField } from './ElementChooser.tsx';
import { highlightColor } from './color.ts';

interface Props {
  readonly base: BaseText;
  readonly anchored: readonly Anchored[];
  /** 처음 볼 주석. 없으면 고르게 한다. */
  readonly start: string | undefined;
  readonly choices: Readonly<Record<string, Choice | undefined>>;
  readonly doneLabel: string;
  readonly onDone: (annotationId: string, choice: Choice) => void;
  readonly onClose?: () => void;
  readonly onCard: (n: number) => void;
}

const STEPS = ['칠한 부분', '기록 한 건', '표의 한 행', '대응표', '태그 한 쌍'];
const COLUMNS = ['시작', '끝', '본문', '색', '메모'];

export function SlowView(props: Props) {
  const placed = props.anchored.filter((a) => a.ranges.length > 0);
  const [id, setId] = useState(props.start);
  const [step, setStep] = useState(0);
  const current = placed.find((a) => a.annotation.id === id);
  const [choice, setChoice] = useState<Choice | undefined>(() =>
    current ? props.choices[colorOf(current.annotation)] : undefined,
  );

  if (!current) {
    return (
      <main className="slow">
        <h1>천천히 보기</h1>
        <p className="lead">따라가 볼 주석 한 건을 고르세요.</p>
        <ul className="pick-one">
          {placed.map((a) => (
            <li key={a.annotation.id}>
              <button
                type="button"
                onClick={() => {
                  setId(a.annotation.id);
                  setChoice(props.choices[colorOf(a.annotation)]);
                }}
              >
                <mark style={{ background: highlightColor(colorOf(a.annotation)) }}>
                  {a.annotation.quote}
                </mark>
                {a.annotation.memo && <span className="gathered-memo">{a.annotation.memo}</span>}
              </button>
            </li>
          ))}
        </ul>
        {props.onClose && (
          <footer className="step-actions">
            <button type="button" className="quiet" onClick={props.onClose}>
              그만 보기
            </button>
          </footer>
        )}
      </main>
    );
  }

  const ready = isComplete(choice) && choice !== 'skip';
  return (
    <main className="slow">
      <h1>
        천천히 보기{' '}
        <CardLink
          number={step < 2 ? 1 : step === 2 ? 2 : step === 3 ? 4 : 3}
          onOpen={props.onCard}
        />
      </h1>
      <ol className="slow-steps">
        {STEPS.map((name, i) => (
          <li
            key={name}
            aria-current={i === step ? 'step' : undefined}
            className={i < step ? 'past' : ''}
          >
            {name}
          </li>
        ))}
      </ol>
      <section className="slow-stage" aria-live="polite" aria-label={STEPS[step]}>
        <Stage
          step={step}
          current={current}
          placed={placed}
          base={props.base}
          choice={choice === 'skip' ? undefined : choice}
          onChoice={setChoice}
        />
      </section>
      <footer className="step-actions">
        {step > 0 && (
          <button type="button" onClick={() => setStep(step - 1)}>
            이전
          </button>
        )}
        {step < 4 ? (
          <button
            type="button"
            className="primary"
            disabled={step === 3 && !ready}
            onClick={() => setStep(step + 1)}
          >
            다음: {STEPS[step + 1]}
          </button>
        ) : (
          <button
            type="button"
            className="primary"
            onClick={() => choice && props.onDone(current.annotation.id, choice)}
          >
            {props.doneLabel}
          </button>
        )}
        {props.onClose && (
          <button type="button" className="quiet" onClick={props.onClose}>
            그만 보기
          </button>
        )}
      </footer>
    </main>
  );
}

function Stage(props: {
  step: number;
  current: Anchored;
  placed: readonly Anchored[];
  base: BaseText;
  choice: Exclude<Choice, 'skip'> | undefined;
  onChoice: (c: Choice) => void;
}) {
  const { step, current, base, choice } = props;
  const a = current.annotation;
  const color = colorOf(a);
  const range = current.ranges[0];
  const unit = base.units[range?.unit ?? 0];
  if (!range || !unit) return null;
  const [first, last] = pointsOf(base, current);
  const cells = (x: Anchored) => [
    ...pointsOf(base, x).map(String),
    x.annotation.quote,
    colorOf(x.annotation),
    x.annotation.memo,
  ];

  switch (step) {
    case 0:
      return (
        <>
          <p>내가 형광펜으로 칠한 부분입니다. 본문은 한 글자도 바뀌지 않았습니다.</p>
          <p className="slow-text">
            {unit.text.slice(0, range.start)}
            <mark style={{ background: highlightColor(color) }}>
              {unit.text.slice(range.start, range.end)}
            </mark>
            {unit.text.slice(range.end)}
          </p>
          {a.memo && <p className="postit">{a.memo}</p>}
        </>
      );
    case 1:
      return (
        <>
          <p>
            컴퓨터는 본문을 고치지 않고 따로 쪽지 한 장을 적어 둡니다. 숫자는 본문의 첫 글자부터 센
            글자의 순번입니다. 빈칸과 부호도 하나로 셉니다.
          </p>
          <Counting base={base} first={first} last={last} color={color} />
          <dl className="record slip">
            <div>
              <dt>시작</dt>
              <dd>{first}번째 글자</dd>
            </div>
            <div>
              <dt>끝</dt>
              <dd>{last}번째 글자</dd>
            </div>
            <div>
              <dt>색</dt>
              <dd>{color}</dd>
            </div>
            <div>
              <dt>메모</dt>
              <dd>{a.memo || '(없음)'}</dd>
            </div>
          </dl>
        </>
      );
    case 2:
      return (
        <>
          <p>쪽지를 차례로 쌓으면 표가 됩니다. 쪽지 한 장이 한 행입니다.</p>
          <table>
            <thead>
              <tr>
                {COLUMNS.map((c) => (
                  <th key={c}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {props.placed
                .slice(
                  Math.max(0, props.placed.indexOf(current) - 1),
                  props.placed.indexOf(current) + 2,
                )
                .map((x) => (
                  <tr key={x.annotation.id} className={x === current ? 'current' : ''}>
                    {cells(x).map((c, i) => (
                      <td key={i}>{c}</td>
                    ))}
                  </tr>
                ))}
            </tbody>
          </table>
        </>
      );
    case 3:
      return (
        <>
          <p>
            <mark style={{ background: highlightColor(color) }}>{color}</mark> 색으로 무엇을
            뜻했나요? 이제 색 대신 이름을 붙입니다. 이 자리는 내가 골라야 다음으로 넘어갑니다.
          </p>
          <blockquote>{a.quote}</blockquote>
          <ElementList
            name="slow-element"
            value={choice?.element}
            onChange={(element) =>
              props.onChoice({ element, ...(choice?.type ? { type: choice.type } : {}) })
            }
          />
          {choice && choice.element !== 'note' && (
            <TypeField
              id="slow-type"
              spec={choice}
              known={[]}
              onChange={(type) => props.onChoice({ element: choice.element, type })}
            />
          )}
          {choice?.element === 'seg' && !cleanValue(choice.type ?? '') && (
            <p className="hint">seg를 골랐다면 type 값에 내 범주의 이름을 적습니다.</p>
          )}
        </>
      );
    default:
      return (
        <>
          <p>
            칠하기 시작한 곳에 여는 태그가, 뗀 곳에 닫는 태그가 놓였습니다. 이제 표시와 본문이 한
            파일 안에 있습니다.
          </p>
          <pre className="slow-code">
            <TagPair {...props} />
          </pre>
          {a.memo && <p className="hint">메모는 태그 바로 뒤의 note에 담깁니다.</p>}
        </>
      );
  }
}

/** 기준 텍스트에서 지금 놓인 자리(1부터, 끝 포함). 파일에 적힌 자리가 밀려 있었어도 바른 수다. */
function pointsOf(base: BaseText, x: Anchored): [number, number] {
  const at = (unit: number, offset: number) => {
    const u = base.units[unit];
    return u ? u.start + Array.from(u.text.slice(0, offset)).length : 0;
  };
  const a = x.ranges[0];
  const b = x.ranges.at(-1);
  return a && b ? [at(a.unit, a.start) + 1, at(b.unit, b.end)] : [0, 0];
}

/** 첫 글자부터 세어 보이는 자: 처음 몇 글자와, 칠한 구간의 앞뒤. */
function Counting({
  base,
  first,
  last,
  color,
}: {
  base: BaseText;
  first: number;
  last: number;
  color: string;
}) {
  const show = new Set<number>();
  for (let i = 1; i <= 8; i++) show.add(i);
  for (const n of [first, last])
    for (let i = n - 2; i <= n + 2; i++) if (i >= 1 && i <= base.points.length) show.add(i);
  const numbers = [...show].sort((x, y) => x - y);
  return (
    <div
      className="counting"
      role="img"
      aria-label={`첫 글자부터 세어 ${first}번째에서 ${last}번째까지`}
    >
      {numbers.map((n, i) => (
        <span key={n} className="count-cell">
          {i > 0 && n - (numbers[i - 1] ?? 0) > 1 && <i>…</i>}
          <span style={n >= first && n <= last ? { background: highlightColor(color) } : undefined}>
            <b>
              {base.points[n - 1] === '\n'
                ? '↵'
                : base.points[n - 1] === ' '
                  ? '␣'
                  : base.points[n - 1]}
            </b>
            <small>{n}</small>
          </span>
        </span>
      ))}
    </div>
  );
}

/** 실제로 저장될 글에서 그 자리만 잘라 보인다. */
function TagPair({
  base,
  current,
  choice,
}: {
  base: BaseText;
  current: Anchored;
  choice: Choice | undefined;
}) {
  if (!choice || choice === 'skip') return null;
  const a = current.annotation;
  const mapping: Mapping = { rows: {}, exceptions: { [a.id]: choice } };
  const spans = toSpans(a.id, current.ranges.slice(0, 1));
  const { doc } = convert(createSkeleton(base, EMPTY_HEADER), spans, [a], mapping);
  const { text, spans: places } = serialize(doc);
  const made = [...descendants(doc.root)].find(
    (el) =>
      el.name === (choice.element === 'note' ? 'seg' : choice.element) &&
      places.has(el.key) &&
      isMine(el),
  );
  function isMine(el: Parameters<typeof getAttr>[0]) {
    // 헤더의 title과 가리기 위해 본문의 것만 고른다.
    return (places.get(el.key)?.start ?? 0) > text.indexOf('<body>');
  }
  const place = made && places.get(made.key);
  if (!place) return null;
  const closeStart = text.lastIndexOf('</', place.end);
  const memoEnd = text.startsWith('<note', place.end)
    ? text.indexOf('</note>', place.end) + 7
    : place.end;
  const before = text.slice(0, place.start).split('>').at(-1)?.slice(-16) ?? '';
  return (
    <>
      …{before}
      <mark className="open-tag">{text.slice(place.start, place.openEnd)}</mark>
      {text.slice(place.openEnd, closeStart)}
      <mark className="open-tag">{text.slice(closeStart, place.end)}</mark>
      <span className="note-tag">{text.slice(place.end, memoEnd)}</span>
      {text.slice(memoEnd, memoEnd + 12).split('<')[0]}…
    </>
  );
}
