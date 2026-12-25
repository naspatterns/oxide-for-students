/** 옆 칸 "태그"(스키마 표를 쓸 때): 고른 표시를 표의 범주로 고치고, 고르지 않았을 때는 범주마다 모아 보인다. */
import { useState } from 'react';
import {
  certLabel,
  changeSpan,
  markUnit,
  marksOf,
  marksOn,
  markWords,
  removeMark,
  setAttribute,
  targetLabel,
  unitAround,
  unitLabel,
  unitMark,
  type Mark,
} from '../core/schema-table/marks.ts';
import { declaredValues } from '../core/schema-table/ana.ts';
import {
  choiceLabel,
  choicesOf,
  isBarePointer,
  rowFor,
  typesOf,
  usableRows,
  type SchemaTable,
} from '../core/schema-table/table.ts';
import { decisionLine } from '../core/rulebook/rulebook.ts';
import { isInlineTag, isUnitElement } from '../core/tei/elements.ts';
import { memoOf, setMemo } from '../core/tei/tagging.ts';
import { fullText, plainText } from '../core/tei/units.ts';
import { findElement, getAttr, type XmlDocument, type XmlElement } from '../core/xml/tree.ts';
import { copyText } from '../platform/files.ts';
import { CertField, Pills, SubtypeField, TargetField } from './MarkFields.tsx';
import { choiceKey, findChoice, markChoice, needsTarget, withTarget, type Aim } from './marking.ts';
import { short } from './shorten.ts';
import { TagText } from './TagText.tsx';

interface Props {
  readonly doc: XmlDocument;
  readonly table: SchemaTable;
  readonly selected: number | undefined;
  readonly onSelect: (key: number | undefined) => void;
  readonly onEdit: (doc: XmlDocument, said?: string) => void;
  readonly onSay: (words: string) => void;
  readonly onAim: Aim;
  /** 결정의 기록을 적는 칸을 둔다. 짝의 규칙서로 검토할 때는 없다. */
  readonly decisions: boolean;
}

export function SchemaPanel(props: Props) {
  const { doc, selected, table } = props;
  const el = selected === undefined ? undefined : findElement(doc.root, selected);
  if (el && isInlineTag(el.name) && el.name !== 'note')
    return <SpanEditor key={el.key} el={el} {...props} />;
  if (el && isUnitElement(el.name) && usableRows(table).some((r) => r.element === el.name))
    return <UnitEditor key={el.key} el={el} {...props} />;
  return <CategoryList {...props} />;
}

const Back = ({ onSelect }: Pick<Props, 'onSelect'>) => (
  <button type="button" className="quiet" onClick={() => onSelect(undefined)}>
    ← 나의 범주 모두 보기
  </button>
);

function SpanEditor({ el, ...props }: Props & { el: XmlElement }) {
  const { doc, table, onEdit, onSelect } = props;
  const [mark] = marksOn(el, declaredValues(doc));
  const now = mark && markChoice(table, mark);
  const memo = memoOf(doc, el.key);
  const words = memo ? fullText(memo) : '';
  if (!mark) return null;
  const change = (next: Partial<Mark>, from = doc) =>
    onEdit(
      changeSpan(from, el.key, {
        element: mark.element,
        type: mark.type,
        subtype: mark.subtype,
        target: mark.target,
        cert: mark.cert,
        ...next,
      }),
    );
  const choices = choicesOf(table).filter((c) => !isUnitElement(c.row.element));
  const aim = () =>
    props.onAim((key) => {
      const { doc: next, id } = withTarget(doc, key);
      change({ target: id ?? '' }, next);
    });
  return (
    <section className="panel-body" aria-label="고른 태그">
      <Back onSelect={onSelect} />
      <h3>
        {now ? choiceLabel(now) : markWords(doc, mark)}{' '}
        <TagText element={el.name} type={getAttr(el, 'type')} />
      </h3>
      <blockquote>{plainText(el)}</blockquote>
      {now?.row.definition && <p className="hint">{now.row.definition}</p>}
      <div className="field">
        <label htmlFor="edit-category">범주</label>
        <select
          id="edit-category"
          value={now ? choiceKey(now) : ''}
          onChange={(e) => {
            const c = findChoice(table, e.target.value);
            if (!c) return;
            const keep = mark.subtype && c.row.subtypes.includes(mark.subtype);
            change({ element: c.row.element, type: c.type, subtype: keep ? mark.subtype : '' });
          }}
        >
          {!now && <option value="">{markWords(doc, mark)} (스키마 표에 없는 이름)</option>}
          {choices.map((c) => (
            <option key={choiceKey(c)} value={choiceKey(c)}>
              {choiceLabel(c)}
            </option>
          ))}
        </select>
      </div>
      <SubtypeField
        name="edit-subtype"
        subtypes={now?.row.subtypes ?? []}
        value={mark.subtype ?? ''}
        onChange={(subtype) => change({ subtype })}
      />
      {(needsTarget(now?.row) || mark.target) && (
        <TargetField target={targetLabel(doc, mark.target)} onAim={aim} />
      )}
      <CertField name="edit-cert" value={mark.cert ?? ''} onChange={(cert) => change({ cert })} />
      <div className="field">
        <label htmlFor="edit-memo">
          메모 <code>note</code>
        </label>
        <textarea
          key={words}
          id="edit-memo"
          rows={2}
          defaultValue={words}
          onBlur={(e) => {
            if (e.target.value.trim() !== words) onEdit(setMemo(doc, el.key, e.target.value));
          }}
        />
      </div>
      <Decision
        {...props}
        el={el}
        quote={plainText(el)}
        decision={now ? choiceLabel({ ...now, subtype: mark.subtype ?? '' }) : markWords(doc, mark)}
        cert={mark.cert}
        reason={words}
      />
      <button
        type="button"
        className="remove"
        onClick={() => {
          onSelect(undefined);
          onEdit(
            removeMark(doc, mark),
            words
              ? '태그와 메모를 떼었습니다. 본문은 그대로입니다.'
              : '태그를 떼었습니다. 본문은 그대로입니다.',
          );
        }}
      >
        태그 떼기
      </button>
    </section>
  );
}

function UnitEditor({ el, ...props }: Props & { el: XmlElement }) {
  const { doc, table, onEdit, onSelect } = props;
  const rows = usableRows(table).filter((r) => r.element === el.name);
  const cert = getAttr(el, 'cert') ?? '';
  const marks = rows.flatMap((row) => {
    const mark = unitMark(doc, el.key, row);
    return mark ? [{ row, mark }] : [];
  });
  return (
    <section className="panel-body" aria-label="고른 단위의 범주">
      <Back onSelect={onSelect} />
      <h3>{unitLabel(doc, el)}</h3>
      <blockquote>{short(plainText(el))}</blockquote>
      {rows.map((row) => {
        const mark = unitMark(doc, el.key, row);
        if (isBarePointer(row)) {
          return (
            <fieldset key={row.id}>
              <legend>{row.name}</legend>
              <TargetField
                target={mark && (targetLabel(doc, mark.target) ?? '없어진 단위')}
                onAim={() =>
                  props.onAim((key) => {
                    const { doc: next, id } = withTarget(doc, key);
                    onEdit(markUnit(next, el.key, { row, type: undefined }, id));
                  })
                }
              />
              {mark && (
                <button
                  type="button"
                  className="quiet"
                  onClick={() => onEdit(removeMark(doc, mark))}
                >
                  가리킴 떼기
                </button>
              )}
            </fieldset>
          );
        }
        return (
          <div key={row.id}>
            <Pills
              name={`unit-${row.id}`}
              legend={row.name}
              none="붙이지 않음"
              options={typesOf(row).map((t) => ({ value: t ?? '', label: t ?? row.name }))}
              value={mark?.type ?? ''}
              onChange={(type) =>
                onEdit(
                  type ? markUnit(doc, el.key, { row, type }) : mark ? removeMark(doc, mark) : doc,
                )
              }
            />
            {mark && (
              <SubtypeField
                name={`unit-sub-${row.id}`}
                subtypes={row.subtypes}
                value={mark.subtype ?? ''}
                onChange={(subtype) =>
                  onEdit(markUnit(doc, el.key, { row, type: mark.type, subtype }))
                }
              />
            )}
          </div>
        );
      })}
      {(marks.length > 0 || cert) && (
        <>
          <CertField
            name="unit-cert"
            value={cert}
            onChange={(value) => onEdit(setAttribute(doc, el.key, 'cert', value))}
          />
          <Decision
            {...props}
            el={el}
            quote={short(plainText(el))}
            decision={marks
              .map(({ row, mark }) =>
                mark.kind === 'pointer'
                  ? `${row.name} ${markWords(doc, mark)}`
                  : `${row.name}: ${markWords(doc, mark)}`,
              )
              .join(', ')}
            cert={cert}
            reason=""
          />
        </>
      )}
    </section>
  );
}

/** 망설인 까닭을 적으면 규칙서의 "결정의 기록"에 붙여 넣을 한 줄을 만들어 준다. */
function Decision(
  props: Props & {
    el: XmlElement;
    quote: string;
    decision: string;
    cert: string | undefined;
    reason: string;
  },
) {
  const [reason, setReason] = useState(props.reason);
  if (!props.decisions) return null;
  const { doc, el } = props;
  const copy = async () => {
    const unit = unitAround(doc, el.key) ?? el;
    const now = new Date();
    const two = (n: number) => String(n).padStart(2, '0');
    const line = decisionLine({
      place: unitLabel(doc, unit),
      quote: props.quote,
      decision: props.decision + (props.cert ? `, 확신 ${certLabel(props.cert) ?? ''}` : ''),
      reason,
      date: `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`,
    });
    props.onSay(
      (await copyText(`${line}\n`))
        ? '한 줄을 복사했습니다. 규칙서의 “결정의 기록” 표 끝에 붙여 넣으세요.'
        : `복사하지 못했습니다. 이 줄을 옮겨 적어 주세요: ${line}`,
    );
  };
  return (
    <details className="decision">
      <summary>망설였다면: 결정의 기록</summary>
      <div className="field">
        <label htmlFor="decision-reason">이렇게 정한 이유</label>
        <textarea
          id="decision-reason"
          rows={2}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
      </div>
      <button type="button" onClick={() => void copy()}>
        규칙서에 붙일 한 줄 복사
      </button>
    </details>
  );
}

function CategoryList({ doc, table, onSelect }: Props) {
  const marks = marksOf(doc).map((mark) => ({ mark, row: rowFor(table, mark) }));
  const known = marks.filter((m) => m.row);
  const unused = choicesOf(table).filter(
    (c) =>
      !known.some(
        ({ mark, row }) => row?.id === c.row.id && (isBarePointer(row) || mark.type === c.type),
      ),
  );
  return (
    <section className="panel-body" aria-label="나의 범주">
      <h3>나의 범주로 표시한 곳 {known.length}건</h3>
      {known.length === 0 && (
        <p className="hint">본문에서 구간을 끌어 고르면 나의 범주가 메뉴로 나타납니다.</p>
      )}
      {choicesOf(table).map((c) => {
        const mine = known.filter(
          ({ mark, row }) => row?.id === c.row.id && (isBarePointer(c.row) || mark.type === c.type),
        );
        if (mine.length === 0) return null;
        return (
          <details key={choiceKey(c)} className="used-group">
            <summary>
              <b>{choiceLabel(c)}</b> {mine.length}
            </summary>
            <ul>
              {mine.map(({ mark }) => {
                const el = findElement(doc.root, mark.key);
                return (
                  el && (
                    <li key={mark.key}>
                      <button type="button" className="quiet" onClick={() => onSelect(mark.key)}>
                        {mark.scope === 'unit' ? unitLabel(doc, el) : plainText(el).slice(0, 40)}
                        {(mark.subtype ?? mark.target) && <small> {markWords(doc, mark)}</small>}
                      </button>
                    </li>
                  )
                );
              })}
            </ul>
          </details>
        );
      })}
      {known.length > 0 && unused.length > 0 && (
        <p className="hint">아직 쓰지 않은 범주: {unused.map((c) => choiceLabel(c)).join(', ')}</p>
      )}
    </section>
  );
}
