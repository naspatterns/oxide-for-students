/** [화면 5-2] 대응표: 색마다 그 색의 주석을 모아 보고, 옮길 요소와 값을 고른다. */
import type { Anchored } from '../core/annotations/anchor.ts';
import type { Annotation } from '../core/annotations/types.ts';
import {
  choiceFor,
  colorOf,
  isComplete,
  mappingToCsv,
  openColors,
  type Choice,
  type Mapping,
  type MappingRow,
} from '../core/mapping/mapping.ts';
import { cleanValue, elementInfo } from '../core/tei/elements.ts';
import { download } from '../platform/files.ts';
import { CardLink } from './CardLink.tsx';
import { ChoicePicker } from './ChoicePicker.tsx';
import { highlightColor } from './color.ts';
import { TagText } from './TagText.tsx';

interface Props {
  readonly anchored: readonly Anchored[];
  readonly mapping: Mapping;
  readonly onChange: (mapping: Mapping) => void;
  readonly onSlowView: (annotation: Annotation) => void;
  readonly onBack: () => void;
  readonly onNext: () => void;
  readonly onCard: (n: number) => void;
}

export function MappingTable({ anchored, mapping, onChange, ...props }: Props) {
  const annotations = anchored.filter((a) => a.status !== 'missing').map((a) => a.annotation);
  const open = openColors(mapping, annotations);
  const colors = Object.keys(mapping.rows).filter((c) => annotations.some((a) => colorOf(a) === c));
  const known = [
    ...new Set(
      [
        ...Object.values(mapping.rows).map((r) => r.choice),
        ...Object.values(mapping.exceptions),
      ].flatMap((c) => (c && c !== 'skip' && c.type ? [cleanValue(c.type)] : [])),
    ),
  ].filter(Boolean);

  const setRow = (color: string, change: Partial<MappingRow>) => {
    const row = mapping.rows[color];
    if (row) onChange({ ...mapping, rows: { ...mapping.rows, [color]: { ...row, ...change } } });
  };
  const setException = (id: string, choice: Choice | undefined) => {
    const { [id]: _old, ...rest } = mapping.exceptions;
    onChange({ ...mapping, exceptions: choice ? { ...rest, [id]: choice } : rest });
  };

  return (
    <main className="mapping">
      <h1>
        대응표 채우기 <CardLink number={4} onOpen={props.onCard} />
      </h1>
      <p className="lead">
        색마다 모인 구절을 훑어보세요. 정말 한 가지 종류인지 확인한 다음, 그 색에 어울리는 이름을
        고릅니다.
      </p>
      {colors.map((color) => {
        const mine = annotations.filter((a) => colorOf(a) === color);
        const row = mapping.rows[color];
        if (!row) return null;
        return (
          <section key={color} className="mapping-row" aria-label={color}>
            <div className="mapping-color" style={{ background: highlightColor(color) }}>
              <h2>{color}</h2>
              <span>{mine.length}건</span>
            </div>
            <ul className="gathered">
              {mine.map((a) => (
                <Gathered
                  key={a.id}
                  annotation={a}
                  color={color}
                  own={mapping.exceptions[a.id]}
                  row={row}
                  known={known}
                  onException={(c) => setException(a.id, c)}
                  onSlowView={() => props.onSlowView(a)}
                />
              ))}
            </ul>
            <div className="mapping-choice">
              <h3>옮길 이름</h3>
              <ChoicePicker
                id={`choice-${color}`}
                label={`${color}의 요소`}
                choice={row.choice}
                known={known}
                onChange={(choice) => setRow(color, { choice })}
              />
              <Result choice={row.choice} />
              <div className="field">
                <label htmlFor={`meaning-${color}`}>
                  이 색으로 칠한 것의 뜻 (비워 두어도 됩니다)
                </label>
                <input
                  id={`meaning-${color}`}
                  type="text"
                  value={row.meaning}
                  onChange={(e) => setRow(color, { meaning: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor={`reason-${color}`}>
                  그렇게 정한 이유 (적어 두면 대응표에 함께 남습니다)
                </label>
                <input
                  id={`reason-${color}`}
                  type="text"
                  value={row.reason}
                  onChange={(e) => setRow(color, { reason: e.target.value })}
                />
              </div>
            </div>
          </section>
        );
      })}
      <footer className="step-actions">
        <button type="button" className="primary" disabled={open.length > 0} onClick={props.onNext}>
          태그로 바꾸기
        </button>
        <button
          type="button"
          onClick={() => download('대응표.csv', mappingToCsv(mapping, annotations), 'text/csv')}
        >
          대응표 내려받기
        </button>
        <button type="button" className="quiet" onClick={props.onBack}>
          파일 다시 고르기
        </button>
        {open.length > 0 && <span className="hint">아직 정할 색: {open.join(', ')}</span>}
      </footer>
    </main>
  );
}

function Result({ choice }: { choice: Choice | undefined }) {
  if (choice === undefined) return <p className="hint">고르면 붙을 태그가 여기에 보입니다.</p>;
  if (choice === 'skip') return <p className="hint">이 색의 주석은 옮기지 않습니다.</p>;
  if (choice.element === 'note')
    return <p className="hint">메모가 그 구간 바로 뒤의 note에 담깁니다.</p>;
  if (!isComplete(choice)) {
    return (
      <p className="hint">
        seg는 type 값에 적은 이름으로 뜻이 드러납니다. 내 범주의 이름을 적어 주세요.
      </p>
    );
  }
  return (
    <p className="result">
      <TagText element={choice.element} type={cleanValue(choice.type ?? '') || undefined} />{' '}
      {elementInfo(choice.element)?.description}
    </p>
  );
}

function Gathered(props: {
  annotation: Annotation;
  color: string;
  own: Choice | undefined;
  row: MappingRow;
  known: readonly string[];
  onException: (choice: Choice | undefined) => void;
  onSlowView: () => void;
}) {
  const { annotation: a, own, row } = props;
  return (
    <li className={own ? 'own' : ''}>
      <mark style={{ background: highlightColor(props.color) }}>{a.quote}</mark>
      {a.memo && <span className="gathered-memo">{a.memo}</span>}
      <span className="gathered-actions">
        {own ? (
          <button type="button" className="quiet" onClick={() => props.onException(undefined)}>
            색을 따르기
          </button>
        ) : (
          <button
            type="button"
            className="quiet"
            onClick={() =>
              props.onException(
                choiceFor({ rows: { [colorOf(a)]: row }, exceptions: {} }, a) ?? { element: 'seg' },
              )
            }
          >
            이것만 다르게
          </button>
        )}
        <button type="button" className="quiet" onClick={props.onSlowView}>
          천천히 보기
        </button>
      </span>
      {own && (
        <ChoicePicker
          id={`own-${a.id}`}
          label={`“${a.quote}”의 요소`}
          choice={own}
          known={props.known}
          onChange={props.onException}
        />
      )}
    </li>
  );
}
