/** [화면 7-2] 스키마 표에 적은 범주만 놓이는 태깅 메뉴. */
import { useState } from 'react';
import {
  markSpan,
  markUnit,
  setAttribute,
  targetLabel,
  unitFor,
  unitLabel,
} from '../core/schema-table/marks.ts';
import {
  choiceLabel,
  isBarePointer,
  typesOf,
  usableRows,
  type Category,
  type SchemaTable,
} from '../core/schema-table/table.ts';
import { elementLabel, isUnitElement } from '../core/tei/elements.ts';
import { addTag } from '../core/tei/tagging.ts';
import type { XmlDocument } from '../core/xml/tree.ts';
import { ManyPicked } from './Crossing.tsx';
import { CertField, SubtypeField, TargetField } from './MarkFields.tsx';
import { choiceKey, findChoice, needsTarget, withTarget, type Aim } from './marking.ts';
import { MenuFrame } from './MenuFrame.tsx';
import { pickedWords } from './picked.ts';
import type { Picked } from './Reader.tsx';
import { useAttach } from './useAttach.tsx';

interface Props {
  readonly doc: XmlDocument;
  readonly table: SchemaTable;
  readonly picked: readonly Picked[];
  readonly at: DOMRect;
  readonly hidden: boolean;
  readonly onAim: Aim;
  readonly onPick: (ranges: readonly Picked[]) => void;
  readonly onDone: (doc: XmlDocument, key: number) => void;
  readonly onClose: () => void;
  /** 구조 기능을 켰을 때만 있다. */
  readonly onStructure: (() => void) | undefined;
}
const NOTE = 'note';

export function SchemaMenu(props: Props) {
  const { doc, table, picked, onPick, onDone, onClose } = props;
  const [chosen, setChosen] = useState<string>();
  const [subtype, setSubtype] = useState('');
  const [target, setTarget] = useState<number>();
  const [cert, setCert] = useState('');
  const [memo, setMemo] = useState('');
  const { attach, question } = useAttach({ doc, picked, onPick, onDone, onClose });

  const choice = findChoice(table, chosen);
  const row = choice?.row;
  const rows = usableRows(table);
  const onUnit = row !== undefined && isUnitElement(row.element);
  const unitOf = (r: Category) => {
    const at = picked[0];
    return at && unitFor(doc, at.unitKey, r.element);
  };
  const unit = onUnit ? unitOf(row) : undefined;
  const pointed = target === undefined ? undefined : withTarget(doc, target);
  const waiting = needsTarget(row) && !pointed;
  const ready = chosen === NOTE ? memo.trim() !== '' : choice !== undefined && !waiting;

  const submit = () => {
    if (chosen === NOTE) {
      attach((d, p, i) => addTag(d, { element: 'note', ...p, memo: i === 0 ? memo : '' }));
      return;
    }
    if (!choice || !row) return;
    const { doc: start, id } = needsTarget(row) ? withTarget(doc, target) : { doc, id: undefined };
    if (unit) {
      let next = markUnit(start, unit.key, { ...choice, subtype }, id);
      if (cert) next = setAttribute(next, unit.key, 'cert', cert);
      onDone(next, unit.key);
      return;
    }
    attach(
      (d, p, i) =>
        markSpan(d, {
          element: row.element,
          type: choice.type,
          subtype,
          target: id,
          cert,
          ...p,
          memo: i === 0 ? memo : '',
        }),
      start,
    );
  };

  const option = (r: Category, type: string | undefined, disabled: boolean) => {
    const key = choiceKey({ row: r, type });
    return (
      <label key={key} className={chosen === key ? 'on' : ''}>
        <input
          type="radio"
          name="category"
          disabled={disabled}
          checked={chosen === key}
          onChange={() => {
            setChosen(key);
            if (row?.id !== r.id) setSubtype('');
          }}
        />
        {choiceLabel({ row: r, type })}
      </label>
    );
  };
  const group = (r: Category) => {
    const types = typesOf(r);
    const away = isUnitElement(r.element) && !unitOf(r);
    return (
      <fieldset key={r.id} className={`category${row?.id === r.id ? ' on' : ''}`}>
        {types.length > 1 && <legend>{r.name}</legend>}
        <div className="pills">{types.map((t) => option(r, t, away))}</div>
        {r.definition && <small>{r.definition}</small>}
        {away && (
          <small>
            {elementLabel(r.element)}(으)로 묶은 곳에 붙일 수 있습니다.{' '}
            {props.onStructure
              ? '먼저 “구조로 묶기”를 눌러 주세요.'
              : '더 보기에서 구조 메뉴를 켜면 묶을 수 있습니다.'}
          </small>
        )}
      </fieldset>
    );
  };
  const spans = rows.filter((r) => !isUnitElement(r.element));
  const units = rows.filter((r) => isUnitElement(r.element));

  return (
    <MenuFrame
      label="태그 붙이기"
      at={props.at}
      words={pickedWords(doc, picked)}
      onClose={onClose}
      hidden={props.hidden}
      other={props.onStructure && { label: '구조로 묶기', onClick: props.onStructure }}
    >
      {question ?? (
        <>
          {!onUnit && <ManyPicked picked={picked} onPick={onPick} />}
          <div className="tag-menu-body">
            <div className="categories" role="radiogroup" aria-label="나의 범주">
              {spans.length > 0 && (
                <>
                  <h3>고른 구절에</h3>
                  {spans.map(group)}
                </>
              )}
              {units.length > 0 && (
                <>
                  <h3>이 단위 전체에</h3>
                  {units.map(group)}
                </>
              )}
              <fieldset className={`category${chosen === NOTE ? ' on' : ''}`}>
                <div className="pills">
                  <label className={chosen === NOTE ? 'on' : ''}>
                    <input
                      type="radio"
                      name="category"
                      checked={chosen === NOTE}
                      onChange={() => setChosen(NOTE)}
                    />
                    메모만 붙이기
                  </label>
                </div>
              </fieldset>
            </div>
            <form
              className="tag-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (ready) submit();
              }}
            >
              {chosen === undefined && <p className="hint">왼쪽에서 나의 범주 하나를 고르세요.</p>}
              {row && (
                <>
                  {unit && (
                    <p>
                      <b>{unitLabel(doc, unit)}</b> 전체에 붙입니다.
                    </p>
                  )}
                  <SubtypeField
                    name="subtype"
                    subtypes={isBarePointer(row) ? [] : row.subtypes}
                    value={subtype}
                    onChange={setSubtype}
                  />
                  {needsTarget(row) && (
                    <TargetField
                      target={pointed && targetLabel(pointed.doc, pointed.id)}
                      onAim={() => props.onAim(setTarget)}
                    />
                  )}
                  <CertField name="cert" value={cert} onChange={setCert} />
                </>
              )}
              {chosen !== undefined && !onUnit && (
                <div className="field">
                  <label htmlFor="mark-memo">
                    메모 <code>note</code>
                    {chosen === NOTE ? '' : ' (없어도 됩니다)'}
                  </label>
                  <textarea
                    id="mark-memo"
                    rows={2}
                    value={memo}
                    placeholder="이 구간에 덧붙일 나의 말"
                    onChange={(e) => setMemo(e.target.value)}
                  />
                </div>
              )}
              {chosen !== undefined && (
                <button type="submit" className="primary" disabled={!ready}>
                  {onUnit ? '이 단위에 붙이기' : '태그 붙이기'}
                </button>
              )}
              {waiting && <p className="hint">가리킬 단위를 고르면 붙일 수 있습니다.</p>}
            </form>
          </div>
        </>
      )}
    </MenuFrame>
  );
}
