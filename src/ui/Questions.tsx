/** 엇갈리거나 겹친 구간을 어떻게 할지 묻는다. 고르기 전에 결과를 보여 준다. */
import {
  ANSWERS,
  preview,
  type Answer,
  type Question,
  type Span,
} from '../core/annotations/conflicts.ts';
import type { Annotation } from '../core/annotations/types.ts';
import type { BaseText } from '../core/base/baseText.ts';
import { choiceFor, colorOf, type Mapping } from '../core/mapping/mapping.ts';
import { cleanValue, elementLabel } from '../core/tei/elements.ts';
import { highlightColor } from './color.ts';

interface Props {
  readonly question: Question;
  readonly remaining: number;
  readonly answered: number;
  readonly base: BaseText;
  readonly annotations: readonly Annotation[];
  readonly mapping: Mapping;
  readonly onAnswer: (a: Answer) => void;
  readonly onUndo: () => void;
  readonly onBack: () => void;
}

export function Questions(props: Props) {
  const { question: q, annotations, mapping, base } = props;
  const byId = (id: string) => annotations.find((a) => a.id === id);
  const name = (s: Span) => {
    const a = byId(s.annotationId);
    const choice = a && choiceFor(mapping, a);
    if (!choice || choice === 'skip') return '';
    return cleanValue(choice.type ?? '') || elementLabel(choice.element) || choice.element;
  };
  const spans = q.kind === 'paragraph' ? q.parts : [q.a, q.b];
  const [a, b] = q.kind === 'paragraph' ? ['', ''] : [name(q.a), name(q.b)];
  const same = a === b;
  const first = same ? `앞의 ${a}` : a;
  const second = same ? `뒤의 ${b}` : b;

  const words: Readonly<Record<Answer, string>> = {
    split: '문단마다 하나씩, 둘로 나누기',
    'first-part': '앞 문단에 있는 부분만 남기기',
    'last-part': '뒤 문단에 있는 부분만 남기기',
    drop: '이 주석은 옮기지 않기',
    'shrink-a': `${first}을(를) 겹치기 전까지 줄이기`,
    'shrink-b': `${second}을(를) 겹친 다음부터로 줄이기`,
    'widen-a': `${first}을(를) 넓혀 ${second}을(를) 품기`,
    'widen-b': `${second}을(를) 넓혀 ${first}을(를) 품기`,
    'a-outside': `둘 다 두기: ${first}이(가) 바깥, ${second}이(가) 안`,
    'b-outside': `둘 다 두기: ${second}이(가) 바깥, ${first}이(가) 안`,
    'only-a': `${same && q.kind === 'same' ? '첫째 주석' : first}만 남기기`,
    'only-b': `${same && q.kind === 'same' ? '둘째 주석' : second}만 남기기`,
  };
  const intro = {
    paragraph:
      '이 주석은 두 문단에 걸쳐 있습니다. 태그는 문단 안에서 열고 닫으므로 어떻게 옮길지 정해 주세요.',
    crossing:
      '두 구간이 일부만 겹칩니다. 태그는 서로 품거나 떨어져 있어야 합니다. 둘 가운데 나의 물음에 더 중요한 것은 무엇인가요?',
    same: '같은 구간에 두 가지 이름을 붙였습니다. 둘 다 둘 수도 있고 하나만 남길 수도 있습니다.',
  }[q.kind];
  const from = Math.max(0, Math.min(...spans.map((s) => s.start)) - 12);

  return (
    <main className="questions">
      <h1>한 번 더 생각해 볼 구간</h1>
      <p className="lead">
        {props.answered + 1}번째 · 남은 것 {props.remaining}개
      </p>
      <section aria-label="구간">
        <p>{intro}</p>
        <ul className="asked">
          {(q.kind === 'paragraph' ? spans.slice(0, 1) : spans).map((s) => {
            const annotation = byId(s.annotationId);
            return annotation ? (
              <li key={s.id}>
                <mark style={{ background: highlightColor(colorOf(annotation)) }}>
                  {annotation.quote}
                </mark>{' '}
                <b>{name(s)}</b>{' '}
                {annotation.memo && <span className="gathered-memo">{annotation.memo}</span>}
              </li>
            ) : null;
          })}
        </ul>
      </section>
      <div className="answers">
        {ANSWERS[q.kind].map((answer) => (
          <button type="button" key={answer} onClick={() => props.onAnswer(answer)}>
            <b>{words[answer]}</b>
            <Preview
              base={base}
              spans={preview(q, answer)}
              from={q.kind === 'paragraph' ? undefined : from}
              name={name}
            />
          </button>
        ))}
      </div>
      <footer className="step-actions">
        {props.answered > 0 && (
          <button type="button" onClick={props.onUndo}>
            앞의 답 고치기
          </button>
        )}
        <button type="button" className="quiet" onClick={props.onBack}>
          대응표로 돌아가기
        </button>
      </footer>
    </main>
  );
}

/** 답을 고르면 어떻게 되는지: 바깥 띠와 안쪽 띠. */
function Preview({
  base,
  spans,
  from,
  name,
}: {
  base: BaseText;
  spans: readonly Span[];
  from: number | undefined;
  name: (s: Span) => string;
}) {
  if (spans.length === 0) return <span className="preview">본문만 남습니다.</span>;
  const units = [...new Set(spans.map((s) => s.unit))];
  return (
    <span className="preview">
      {units.map((unit) => {
        const value = base.units[unit]?.text ?? '';
        const here = spans
          .filter((s) => s.unit === unit)
          .sort((x, y) => x.start - y.start || y.end - x.end || x.depth - y.depth);
        const start = from ?? Math.max(0, Math.min(...here.map((s) => s.start)) - 8);
        const end = Math.min(value.length, Math.max(...here.map((s) => s.end)) + 10);
        return (
          <span key={unit} className="preview-line">
            {start > 0 && '…'}
            {nest(value, here, start, end, name)}
            {end < value.length && '…'}
          </span>
        );
      })}
    </span>
  );
}

function nest(
  value: string,
  spans: readonly Span[],
  start: number,
  end: number,
  name: (s: Span) => string,
): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let at = start;
  let rest = spans;
  while (rest.length > 0) {
    const [outer, ...others] = rest;
    if (!outer) break;
    const inside = others.filter((s) => s.start < outer.end);
    out.push(value.slice(at, outer.start));
    out.push(
      <span key={outer.id} className="tag" data-label={name(outer)}>
        {nest(value, inside, outer.start, outer.end, name)}
      </span>,
    );
    at = outer.end;
    rest = others.filter((s) => s.start >= outer.end);
  }
  out.push(value.slice(at, end));
  return out;
}
