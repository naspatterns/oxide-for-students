/** 문서에는 있고 스키마 표에는 없는 이름. 옮기거나 그대로 두는 것은 학생이 고른다. */
import { useState } from 'react';
import {
  canMoveTo,
  markWords,
  reassign,
  straysOf,
  type Stray,
} from '../core/schema-table/marks.ts';
import {
  choiceLabel,
  choicesOf,
  renamedTo,
  rowFor,
  type Choice,
  type SchemaTable,
} from '../core/schema-table/table.ts';
import { plainText } from '../core/tei/units.ts';
import { findElement, type XmlDocument } from '../core/xml/tree.ts';
import { choiceKey } from './marking.ts';
import { short } from './shorten.ts';

interface Props {
  readonly doc: XmlDocument;
  readonly table: SchemaTable;
  /** 고치기 전의 표들. 이름만 바꾼 것을 알아보는 데 쓴다. */
  readonly past: readonly SchemaTable[];
  readonly kept: readonly string[];
  readonly onKeep: (kept: readonly string[]) => void;
  readonly onEdit: (doc: XmlDocument, said?: string) => void;
  readonly onSelect: (key: number) => void;
}

/** 옮길 수 있는 곳들. 세부 분류까지 고를 수 있어, 합친 범주의 옛 이름을 남길 수 있다. */
const optionsFor = (table: SchemaTable, stray: Stray): Choice[] =>
  choicesOf(table)
    .flatMap((c): Choice[] => [c, ...c.row.subtypes.map((subtype) => ({ ...c, subtype }))])
    .filter((c) => stray.marks.every((m) => canMoveTo(m, c)));
const optionKey = (c: Choice) => `${choiceKey(c)}/${c.subtype ?? ''}`;

function suggest(props: Props, stray: Stray): Choice | undefined {
  const [mark] = stray.marks;
  // 이 이름이 마지막으로 표에 있던 때와 지금을 견준다.
  const before =
    mark &&
    props.past.findLast((t) => {
      const row = rowFor(t, mark);
      return row && (!mark.subtype || row.subtypes.includes(mark.subtype));
    });
  return before && mark && renamedTo(before, props.table, mark);
}

export function StrayList(props: Props) {
  const all = straysOf(props.doc, props.table);
  const open = all.filter((s) => !props.kept.includes(s.id));
  const kept = all.filter((s) => props.kept.includes(s.id));
  if (all.length === 0) return null;
  return (
    <section className="strays" aria-label="스키마 표에 없는 이름">
      {open.length > 0 && (
        <>
          <h3>스키마 표에 없는 이름 {open.length}가지</h3>
          <p className="hint">
            문서는 그대로 유효합니다. 표를 고치면서 이름이 바뀌었다면 여기에서 한꺼번에 옮길 수
            있습니다.
          </p>
          <ul>
            {open.map((s) => (
              <StrayRow key={s.id} stray={s} suggested={suggest(props, s)} {...props} />
            ))}
          </ul>
        </>
      )}
      {kept.length > 0 && (
        <details>
          <summary>그대로 두기로 한 이름 {kept.length}가지</summary>
          <ul>
            {kept.map((s) => (
              <li key={s.id}>
                {s.marks[0] && markWords(props.doc, s.marks[0])} {s.marks.length}곳{' '}
                <button
                  type="button"
                  className="quiet"
                  onClick={() => props.onKeep(props.kept.filter((k) => k !== s.id))}
                >
                  다시 보기
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

function StrayRow({
  stray,
  suggested,
  ...props
}: Props & { stray: Stray; suggested: Choice | undefined }) {
  const { doc, table } = props;
  const [picked, setPicked] = useState<string>();
  const [first] = stray.marks;
  if (!first) return null;
  const options = stray.reason === 'target' ? [] : optionsFor(table, stray);
  const value = picked ?? (suggested ? optionKey(suggested) : '');
  const to = options.find((c) => optionKey(c) === value);
  const name = markWords(doc, first);
  const el = findElement(doc.root, first.key);
  return (
    <li className="stray">
      <p>
        <b>{name}</b> {stray.marks.length}곳{' '}
        <button type="button" className="quiet" onClick={() => props.onSelect(first.key)}>
          “{el ? short(plainText(el)) : ''}”
        </button>
      </p>
      {stray.reason === 'target' && (
        <p className="hint">가리키던 단위가 없어졌습니다. 구절을 눌러 다시 골라 주세요.</p>
      )}
      {stray.reason !== 'target' && options.length === 0 && (
        <p className="hint">
          옮길 수 있는 범주가 표에 없습니다. 표에 더하거나 그대로 둘 수 있습니다.
        </p>
      )}
      <div className="stray-actions">
        {options.length > 0 && (
          <>
            <select
              aria-label={`${name}을(를) 옮길 범주`}
              value={to ? value : ''}
              onChange={(e) => setPicked(e.target.value)}
            >
              <option value="">옮길 범주 고르기</option>
              {options.map((c) => (
                <option key={optionKey(c)} value={optionKey(c)}>
                  {choiceLabel(c)}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={!to}
              onClick={() => {
                if (to)
                  props.onEdit(
                    reassign(doc, stray.marks, to),
                    `${name} ${stray.marks.length}곳을 ${choiceLabel(to)}(으)로 옮겼습니다.`,
                  );
              }}
            >
              모두 옮기기
            </button>
          </>
        )}
        <button
          type="button"
          className="quiet"
          onClick={() => props.onKeep([...props.kept, stray.id])}
        >
          그대로 두기
        </button>
      </div>
      {suggested && picked === undefined && (
        <p className="hint">표에서 이름을 바꾼 것으로 보여 새 이름을 골라 두었습니다.</p>
      )}
    </li>
  );
}
