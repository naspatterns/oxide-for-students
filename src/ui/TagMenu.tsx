/** [화면 5-4] 구간을 고르면 나타나는 요소 메뉴와 속성·메모 칸. */
import { useLayoutEffect, useRef, useState } from 'react';
import { cleanValue, STARTER_ELEMENTS } from '../core/tei/elements.ts';
import { addTag, removeTag, trimRange, usedTags, type TagSpec } from '../core/tei/tagging.ts';
import { fullText, plainText } from '../core/tei/units.ts';
import { findElement, type XmlDocument, type XmlElement } from '../core/xml/tree.ts';
import { ElementList, TypeField } from './ElementChooser.tsx';
import type { Picked } from './Reader.tsx';
import { TagText } from './TagText.tsx';

interface Props {
  readonly doc: XmlDocument;
  readonly picked: readonly Picked[];
  readonly at: DOMRect;
  readonly onPick: (ranges: readonly Picked[]) => void;
  readonly onDone: (doc: XmlDocument, key: number) => void;
  readonly onClose: () => void;
}

const NAMES = STARTER_ELEMENTS.map((e) => e.name);
const short = (s: string) => (s.length > 24 ? `${s.slice(0, 24)}…` : s);

export function TagMenu({ doc, picked, at, onPick, onDone, onClose }: Props) {
  const [spec, setSpec] = useState<TagSpec>();
  const [memo, setMemo] = useState('');
  const [crossing, setCrossing] = useState<{
    other: XmlElement;
    index: number;
    start: number;
    end: number;
  }>();
  const box = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState({ left: 0, top: 0 });

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const { width, height } = el.getBoundingClientRect();
    const left = Math.min(Math.max(12, at.left - 40), window.innerWidth - width - 12);
    const below = at.bottom + 10;
    const top =
      below + height < window.innerHeight - 12
        ? below
        : at.top - height - 10 > 12
          ? at.top - height - 10
          : Math.max(12, window.innerHeight - height - 12);
    setPlace({
      left: Math.max(12, left),
      top: Math.max(12, Math.min(top, window.innerHeight - height - 12)),
    });
  }, [at, spec, crossing, picked.length]);

  const words = picked
    .map((p) => {
      const unit = findElement(doc.root, p.unitKey);
      return unit ? plainText(unit).slice(p.start, p.end).trim() : '';
    })
    .join(' / ');
  const used = usedTags(doc, NAMES);
  const known = [...new Set(used.flatMap((u) => u.spec.type ?? []))];
  const needsType = spec?.element === 'seg' && cleanValue(spec.type ?? '') === '';
  const needsMemo = spec?.element === 'note' && memo.trim() === '';
  const ready = spec !== undefined && !needsType && !needsMemo;

  const attach = (chosen: TagSpec, start = doc) => {
    let next = start;
    let key = -1;
    for (const [index, p] of picked.entries()) {
      const r = addTag(next, { ...chosen, ...p, memo: index === 0 ? memo : '' });
      if (r.ok) {
        next = r.doc;
        if (key < 0) key = r.key;
      } else if (r.reason === 'crossing') {
        setSpec(chosen);
        setCrossing({ other: r.other, index, ...r.range });
        return;
      }
    }
    if (key >= 0) onDone(next, key);
    else onClose();
  };

  const adjust = (change: (p: Picked) => Picked) => {
    onPick(picked.map((p, i) => (i === crossing?.index ? change(p) : p)));
    setCrossing(undefined);
  };

  return (
    <div
      ref={box}
      className="tag-menu"
      role="dialog"
      aria-label="태그 붙이기"
      data-keep-pick=""
      style={place}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
      }}
    >
      <header>
        <p>
          고른 구간 <b>“{short(words)}”</b>
        </p>
        <button type="button" className="quiet" onClick={onClose}>
          닫기
        </button>
      </header>

      {crossing ? (
        <CrossingQuestion
          picked={picked[crossing.index]}
          unit={findElement(doc.root, picked[crossing.index]?.unitKey ?? -1)}
          crossing={crossing}
          onWiden={(start, end) => adjust((p) => ({ ...p, start, end }))}
          onReplace={() => {
            setCrossing(undefined);
            if (spec) attach(spec, removeTag(doc, crossing.other.key));
          }}
          onCancel={onClose}
        />
      ) : (
        <>
          {picked.length > 1 && (
            <div className="ask">
              <p>
                문단 {picked.length}개에 걸쳐 있습니다. 태그는 문단을 넘어가지 않으므로 문단마다
                하나씩 붙입니다.
              </p>
              <button type="button" onClick={() => onPick(picked.slice(0, 1))}>
                첫 문단에만 붙이기
              </button>
            </div>
          )}
          {used.length > 0 && (
            <div className="used" aria-label="내가 쓰는 이름">
              <span>내가 쓰는 이름</span>
              {used.slice(0, 6).map((u) => (
                <button
                  type="button"
                  key={`${u.spec.element}/${u.spec.type ?? ''}`}
                  aria-pressed={
                    spec?.element === u.spec.element && (spec.type ?? '') === (u.spec.type ?? '')
                  }
                  onClick={() => setSpec(u.spec)}
                >
                  <TagText element={u.spec.element} type={u.spec.type} />
                </button>
              ))}
            </div>
          )}
          <div className="tag-menu-body">
            <ElementList
              name="tag-element"
              value={spec?.element}
              onChange={(element) =>
                setSpec((s) => ({ element, ...(s?.type ? { type: s.type } : {}) }))
              }
            />
            <form
              className="tag-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (ready) attach(spec);
              }}
            >
              {spec ? (
                <>
                  {spec.element !== 'note' && (
                    <TypeField
                      id="tag-type"
                      spec={spec}
                      known={known}
                      onChange={(type) => setSpec({ ...spec, type })}
                    />
                  )}
                  <div className="field">
                    <label htmlFor="tag-memo">
                      메모 <code>note</code>
                      {spec.element === 'note' ? '' : ' (없어도 됩니다)'}
                    </label>
                    <textarea
                      id="tag-memo"
                      rows={3}
                      value={memo}
                      placeholder="이 구간에 덧붙일 나의 말"
                      onChange={(e) => setMemo(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="primary" disabled={!ready}>
                    태그 붙이기
                  </button>
                  {needsType && (
                    <p className="hint">type 값에 내 범주의 이름을 적으면 붙일 수 있습니다.</p>
                  )}
                  {needsMemo && <p className="hint">메모를 적으면 붙일 수 있습니다.</p>}
                </>
              ) : (
                <p className="hint">왼쪽에서 이 구간의 이름을 고르세요.</p>
              )}
            </form>
          </div>
        </>
      )}
    </div>
  );
}

function CrossingQuestion(props: {
  picked: Picked | undefined;
  unit: XmlElement | undefined;
  crossing: { other: XmlElement; start: number; end: number };
  onWiden: (start: number, end: number) => void;
  onReplace: () => void;
  onCancel: () => void;
}) {
  const { picked, unit, crossing } = props;
  if (!picked || !unit) return null;
  const value = plainText(unit);
  const wide = {
    start: Math.min(picked.start, crossing.start),
    end: Math.max(picked.end, crossing.end),
  };
  const narrow = trimRange(
    value,
    picked.start < crossing.start
      ? { start: picked.start, end: crossing.start }
      : { start: crossing.end, end: picked.end },
  );
  const name = `“${short(fullText(crossing.other))}”`;
  return (
    <div className="ask">
      <p>
        고른 구간이 앞서 붙인 <TagText element={crossing.other.name} /> {name}와(과) 일부만
        겹칩니다. 태그는 서로 품거나 떨어져 있어야 하니, 어떻게 할지 골라 주세요.
      </p>
      <button type="button" onClick={() => props.onWiden(wide.start, wide.end)}>
        넓혀서 모두 품기 <q>{short(value.slice(wide.start, wide.end))}</q>
      </button>
      {narrow.start < narrow.end && (
        <button type="button" onClick={() => props.onWiden(narrow.start, narrow.end)}>
          겹치지 않게 줄이기 <q>{short(value.slice(narrow.start, narrow.end))}</q>
        </button>
      )}
      <button type="button" onClick={props.onReplace}>
        앞서 붙인 태그를 떼고 붙이기
      </button>
      <button type="button" className="quiet" onClick={props.onCancel}>
        그만두기
      </button>
    </div>
  );
}
