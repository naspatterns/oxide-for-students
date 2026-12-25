/** [화면 7-1] 스키마 표: 한 칸이 범주 하나. 저장하면 04_규칙서/스키마표.csv가 된다. */
import { useState, type ReactNode } from 'react';
import { KIND_LABELS } from '../core/schema-table/csv.ts';
import {
  formatValues,
  isBarePointer,
  newCategory,
  parseValues,
  problemOf,
  typesOf,
  usableRows,
  type AttributeKind,
  type Category,
  type RowProblem,
  type SchemaTable,
} from '../core/schema-table/table.ts';
import {
  elementInfo,
  isUnitElement,
  MORE_ELEMENTS,
  STARTER_ELEMENTS,
  UNIT_ELEMENTS,
  usesAna,
} from '../core/tei/elements.ts';
import { FileButton } from './FileButton.tsx';

interface Props {
  readonly table: SchemaTable;
  readonly name: string;
  readonly saved: boolean;
  readonly canUndo: boolean;
  /** 열린 문서에 이미 붙은 이름이 있다. */
  readonly canUseTags: boolean;
  /** 태깅 화면으로, 또는 처음으로. */
  readonly backLabel: string;
  readonly onChange: (table: SchemaTable) => void;
  readonly onUndo: () => void;
  readonly onOpen: (file: File) => void;
  readonly onFromTags: () => void;
  readonly onSave: () => void;
  readonly onBack: () => void;
  /** 표에 없는 이름과 규칙서. */
  readonly children: ReactNode;
}

const PROBLEMS: Readonly<Record<RowProblem, string>> = {
  name: '범주의 이름을 적으면 메뉴에 나타납니다.',
  element: '요소를 고르면 메뉴에 나타납니다.',
  unsupported: '이 요소는 여기에서 붙일 수 없어 메뉴에 나타나지 않습니다. 표에는 그대로 남습니다.',
  same: '위의 범주와 요소와 값이 같아 구별되지 않습니다. type의 값을 다르게 적거나 하나로 합쳐 주세요.',
  'second-pointer':
    '한 단위에는 가리키는 범주를 하나만 둘 수 있습니다. 위의 범주와 합치거나 구절에 붙이는 요소로 바꾸어 주세요.',
};
/** 이보다 많아지면 덜어 볼 것을 권한다(7주차 교안의 점검 지점). */
const MANY = 7;

export function SchemaPage(props: Props) {
  const { table, onChange } = props;
  const change = (row: Category, fields: Partial<Category>) =>
    onChange({ ...table, rows: table.rows.map((r) => (r === row ? { ...r, ...fields } : r)) });
  const add = () => onChange({ ...table, rows: [...table.rows, newCategory()] });
  const usable = usableRows(table).length;
  return (
    <main className="schema">
      <header className="schema-top">
        <button type="button" className="quiet" onClick={props.onBack}>
          ← {props.backLabel}
        </button>
        <span>
          <small>
            {props.name}
            {!props.saved && table.rows.length > 0 && ' · 파일로 저장하지 않은 변경 있음'}
          </small>
        </span>
        <button type="button" disabled={!props.canUndo} onClick={props.onUndo}>
          되돌리기
        </button>
        <FileButton accept=".csv" label="스키마 표나 대응표 열기" onFile={props.onOpen}>
          CSV 열기
        </FileButton>
        <button
          type="button"
          className="primary"
          disabled={table.rows.length === 0}
          onClick={props.onSave}
        >
          저장
        </button>
      </header>
      <h1>스키마 표</h1>
      <p className="lead">
        나의 물음에 답하는 데 필요한 범주를 적습니다. 여기에 적은 것이 태깅 메뉴가 됩니다.
      </p>
      <details className="good">
        <summary>좋은 범주의 조건</summary>
        <ul>
          <li>나의 물음에 답하는 데 필요하다. 답이 될 표의 열 하나와 짝지어진다.</li>
          <li>서로 구별된다. 한 구절을 두고 어느 쪽인지 정할 수 있다.</li>
          <li>글에 있는 단서로 판별한다. 다른 사람이 보아도 같은 곳을 고를 수 있다.</li>
          <li>수가 적다. 셋에서 다섯이면 넉넉하다.</li>
        </ul>
      </details>

      {table.rows.length === 0 ? (
        <section className="schema-start" aria-label="표 시작하기">
          <button type="button" className="big primary" onClick={add}>
            <b>빈 표에서 시작하기</b>
            <span>범주를 하나씩 적습니다</span>
          </button>
          <FileButton
            className="big"
            accept=".csv"
            label="대응표에서 시작하기"
            onFile={props.onOpen}
          >
            <b>5주차의 대응표에서 시작하기</b>
            <span>대응표.csv의 색마다 범주 하나가 됩니다</span>
          </FileButton>
          {props.canUseTags && (
            <button type="button" className="big" onClick={props.onFromTags}>
              <b>이 문서에 붙인 이름에서 시작하기</b>
              <span>이미 쓴 이름마다 범주 하나가 됩니다</span>
            </button>
          )}
        </section>
      ) : (
        <>
          <ol className="category-rows">
            {table.rows.map((row, i) => (
              <CategoryRow
                key={row.id}
                row={row}
                number={i + 1}
                problem={problemOf(table, row)}
                onChange={(fields) => change(row, fields)}
                onRemove={() => onChange({ ...table, rows: table.rows.filter((r) => r !== row) })}
                onUp={
                  i === 0
                    ? undefined
                    : () =>
                        onChange({
                          ...table,
                          rows: table.rows.toSpliced(i, 1).toSpliced(i - 1, 0, row),
                        })
                }
              />
            ))}
          </ol>
          {table.rows.length >= MANY && (
            <p className="ask">
              범주가 {table.rows.length}개입니다. 답이 될 표의 열과 하나씩 짝지어 보고, 짝이 없는
              것은 덜어 내도 좋습니다.
            </p>
          )}
          <div className="step-actions">
            <button type="button" onClick={add}>
              범주 더하기
            </button>
            <button type="button" className="primary" onClick={props.onBack}>
              {props.backLabel}
            </button>
            <span className="hint">메뉴에 나타날 범주 {usable}개</span>
          </div>
        </>
      )}
      {props.children}
    </main>
  );
}

/** 칸을 떠날 때 적는다. 값의 목록은 적는 도중에 나누지 않는다. */
function Field(props: {
  readonly label: string;
  readonly value: string;
  readonly onCommit: (value: string) => void;
  readonly long?: boolean;
  readonly placeholder?: string;
  readonly className?: string;
}) {
  const [draft, setDraft] = useState({ from: props.value, text: props.value });
  // 되돌리기로 값이 바뀌면 칸도 따라 바뀐다.
  if (draft.from !== props.value) setDraft({ from: props.value, text: props.value });
  const commit = () => {
    if (draft.text !== props.value) props.onCommit(draft.text);
  };
  const shared = {
    value: draft.text,
    placeholder: props.placeholder,
    onBlur: commit,
  };
  const set = (text: string) => setDraft({ from: props.value, text });
  return (
    <label className={`cell ${props.className ?? ''}`}>
      <span>{props.label}</span>
      {props.long ? (
        <textarea rows={2} {...shared} onChange={(e) => set(e.target.value)} />
      ) : (
        <input
          type="text"
          autoComplete="off"
          {...shared}
          onChange={(e) => set(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) commit();
          }}
        />
      )}
    </label>
  );
}

function CategoryRow(props: {
  readonly row: Category;
  readonly number: number;
  readonly problem: RowProblem | undefined;
  readonly onChange: (fields: Partial<Category>) => void;
  readonly onRemove: () => void;
  readonly onUp: (() => void) | undefined;
}) {
  const { row, problem, onChange } = props;
  const known = elementInfo(row.element) !== undefined || isUnitElement(row.element);
  const bare = isBarePointer(row);
  return (
    <li className="category-row" aria-label={`범주 ${props.number}`}>
      <div className="cells">
        <Field
          label="범주"
          className="name"
          value={row.name}
          placeholder="예: 받는 방식"
          onCommit={(name) => onChange({ name: name.trim() })}
        />
        <label className="cell">
          <span>요소</span>
          <select value={row.element} onChange={(e) => onChange({ element: e.target.value })}>
            <option value="">고르기</option>
            <optgroup label="구절에 붙이는 것">
              {[...STARTER_ELEMENTS.filter((e) => e.name !== 'note'), ...MORE_ELEMENTS].map((e) => (
                <option key={e.name} value={e.name}>
                  {`${e.label} <${e.name}>`}
                </option>
              ))}
            </optgroup>
            <optgroup label="단위 전체에 붙이는 것">
              {UNIT_ELEMENTS.map((e) => (
                <option key={e.name} value={e.name}>
                  {`${e.label} <${e.name}>`}
                </option>
              ))}
            </optgroup>
            {row.element && !known && <option value={row.element}>{`<${row.element}>`}</option>}
          </select>
        </label>
        <label className="cell">
          <span>속성의 종류</span>
          <select
            value={row.kind}
            onChange={(e) => onChange({ kind: e.target.value as AttributeKind })}
          >
            {Object.entries(KIND_LABELS).map(([kind, label]) => (
              <option key={kind} value={kind}>
                {label}
              </option>
            ))}
          </select>
        </label>
        {!bare && (
          <>
            <Field
              label="type의 값"
              value={formatValues(row.types)}
              placeholder={
                row.name ? `비우면 ${typesOf(row)[0] ?? '요소만 씁니다'}` : '질문 / 답변'
              }
              onCommit={(v) => onChange({ types: parseValues(v) })}
            />
            <Field
              label="세부 분류(subtype)의 값 목록"
              value={formatValues(row.subtypes)}
              placeholder="없어도 됩니다. 되물음 / 반례"
              onCommit={(v) => onChange({ subtypes: parseValues(v) })}
            />
          </>
        )}
        <Field
          label="정의"
          long
          className="wide"
          value={row.definition}
          placeholder="무엇을 이 범주로 보는지 한 문장으로"
          onCommit={(definition) => onChange({ definition: definition.trim() })}
        />
        <Field
          label="예"
          long
          className="wide"
          value={row.example}
          placeholder="나의 텍스트에서 가져온 예"
          onCommit={(example) => onChange({ example: example.trim() })}
        />
      </div>
      <footer>
        {problem ? (
          <span className="hint">{PROBLEMS[problem]}</span>
        ) : (
          <span className="result">
            이렇게 적힙니다: <Result row={row} />
          </span>
        )}
        <span className="row-actions">
          {props.onUp && (
            <button type="button" className="quiet" onClick={props.onUp}>
              위로
            </button>
          )}
          <button type="button" className="quiet" onClick={props.onRemove}>
            빼기
          </button>
        </span>
      </footer>
    </li>
  );
}

function Result({ row }: { row: Category }) {
  const type = typesOf(row)[0];
  const [subtype] = isBarePointer(row) ? [] : row.subtypes;
  const attrs: [string, string][] = [];
  if (type && usesAna(row.element))
    attrs.push(['ana', [`#${type}`, ...(subtype ? [`#${type}.${subtype}`] : [])].join(' ')]);
  else {
    if (type) attrs.push(['type', type]);
    if (subtype) attrs.push(['subtype', subtype]);
  }
  if (row.kind === 'pointer') attrs.push(['corresp', '#sp11']);
  return (
    <code className="tag-text">
      &lt;{row.element}
      {attrs.map(([name, value]) => (
        <span key={name}>
          {' '}
          <span className="attr">{name}</span>=<span className="value">&quot;{value}&quot;</span>
        </span>
      ))}
      &gt;
    </code>
  );
}
