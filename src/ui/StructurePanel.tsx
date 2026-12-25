/** 옆 칸 "구조": 개요와, 고른 단위를 고치는 칸. */
import { useState } from 'react';
import { divisionKind, kindInfo, type UnitKind } from '../core/structure/kinds.ts';
import { isDivision } from '../core/structure/blocks.ts';
import { nameOf, outlineOf, summarize } from '../core/structure/outline.ts';
import { peopleOf, setSpeaker } from '../core/structure/people.ts';
import { changeUnit, dissolve, joinable, joinPrevious } from '../core/structure/structure.ts';
import { linesOf, structuralUnit } from '../core/structure/unit.ts';
import { getAttr, type XmlDocument, type XmlElement } from '../core/xml/tree.ts';
import { Outline, Summary } from './Outline.tsx';
import type { Picked } from './Reader.tsx';
import { JOINS, REASONS } from './structureWords.ts';

interface Props {
  readonly doc: XmlDocument;
  readonly selected: number | undefined;
  readonly onSelect: (key: number | undefined) => void;
  readonly onEdit: (doc: XmlDocument, said?: string) => void;
  readonly onSay: (words: string) => void;
  /** 고른 단위의 줄들로 구조 메뉴를 연다. */
  readonly onMenu: (ranges: readonly Picked[], at: DOMRect) => void;
  readonly onOnlyOutline: () => void;
}

export function StructurePanel(props: Props) {
  const { doc, selected } = props;
  const nodes = outlineOf(doc);
  const summary = summarize(nodes);
  const unit = structuralUnit(doc, selected);
  return (
    <section className="panel-body structure-panel" aria-label="구조">
      <div className="structure-outline">
        <h3>
          개요{' '}
          <button type="button" className="quiet" onClick={props.onOnlyOutline}>
            본문 가리고 개요만 보기
          </button>
        </h3>
        <Summary summary={summary} />
        {summary.counts.length === 0 && (
          <p className="hint">
            본문에서 한 단위를 끌어 고르면 구조 메뉴가 나타납니다. 단위를 만들 때마다 이 나무가
            자랍니다.
          </p>
        )}
        <Outline nodes={nodes} selected={selected} excerpts onSelect={props.onSelect} />
      </div>
      {unit && <UnitEditor key={unit.key} el={unit} {...props} />}
    </section>
  );
}

const CHANGES: readonly UnitKind[] = ['speech', 'section', 'gloss', 'saying'];

function currentKind(el: XmlElement): UnitKind | undefined {
  if (el.name === 'sp') return 'speech';
  if (!isDivision(el)) return undefined;
  const kind = divisionKind(el);
  return kind === 'group' ? 'section' : kind === 'named' ? undefined : kind;
}

function UnitEditor({ el, ...props }: Props & { el: XmlElement }) {
  const { doc, onEdit, onSelect } = props;
  const people = peopleOf(doc);
  const { label, detail } = nameOf(el, people);
  const n = getAttr(el, 'n');
  const join = joinable(doc, el.key);
  const box = el.name === 'sp' || isDivision(el);
  const now = currentKind(el);

  const change = (kind: UnitKind) => {
    const r = changeUnit(doc, el.key, kind);
    if (r.ok) {
      onEdit(r.doc);
      onSelect(r.key);
    } else if ('refused' in r) props.onSay(REASONS[r.refused]);
    else {
      // 걸친 태그가 있으면 메뉴에서 묻고 답한다.
      props.onSay('이 단위에 걸친 태그가 있습니다. 먼저 단위를 푼 뒤 구조 메뉴에서 묶어 주세요.');
    }
  };
  return (
    <div className="unit-editor" role="region" aria-label="고른 단위">
      <h3>
        {label} {n} {el.name !== 'sp' && detail} <code>{el.name}</code>
      </h3>
      {el.name === 'sp' && (
        <SpeakerField
          key={detail}
          name={detail}
          known={people.map((p) => p.name)}
          onSave={(name) => onEdit(setSpeaker(doc, el.key, name))}
        />
      )}
      <div className="unit-actions">
        <button
          type="button"
          onClick={(e) => props.onMenu(linesOf(doc, el), e.currentTarget.getBoundingClientRect())}
        >
          구조 메뉴 열기
        </button>
        {join && (
          <button
            type="button"
            onClick={() => {
              onSelect(
                join.how === 'merge'
                  ? join.previous.key
                  : el.name === 'p'
                    ? el.key
                    : join.previous.key,
              );
              onEdit(joinPrevious(doc, el.key));
            }}
          >
            {JOINS[join.how]}
          </button>
        )}
        {el.name !== 'p' && (
          <button
            type="button"
            onClick={() => {
              onSelect(undefined);
              onEdit(dissolve(doc, el.key), `${label}을(를) 풀었습니다. 본문은 그대로입니다.`);
            }}
          >
            {label} 풀기
          </button>
        )}
      </div>
      {box && (
        <details>
          <summary>다른 단위로 바꾸기</summary>
          <div className="unit-actions">
            {CHANGES.filter((k) => k !== now).map((k) => (
              <button key={k} type="button" onClick={() => change(k)}>
                {kindInfo(k).label} <code>{kindInfo(k).element}</code>
              </button>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

function SpeakerField(props: {
  name: string;
  known: readonly string[];
  onSave: (name: string) => void;
}) {
  const [value, setValue] = useState(props.name);
  const save = () => {
    if (value.trim() !== props.name) props.onSave(value);
  };
  return (
    <div className="field">
      <label htmlFor="edit-speaker">
        화자 <code>who</code>
      </label>
      <input
        id="edit-speaker"
        type="text"
        list="edit-speaker-known"
        autoComplete="off"
        value={value}
        placeholder="누가 한 말인가요"
        onChange={(e) => setValue(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.nativeEvent.isComposing) save();
        }}
      />
      <datalist id="edit-speaker-known">
        {props.known.map((k) => (
          <option key={k} value={k} />
        ))}
      </datalist>
    </div>
  );
}
