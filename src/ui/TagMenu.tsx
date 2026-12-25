/** [화면 5-4] 구간을 고르면 나타나는 요소 메뉴와 속성·메모 칸. */
import { useState } from 'react';
import { cleanValue, STARTER_ELEMENTS } from '../core/tei/elements.ts';
import { addTag, usedTags, type TagSpec } from '../core/tei/tagging.ts';
import type { XmlDocument } from '../core/xml/tree.ts';
import { ManyPicked } from './Crossing.tsx';
import { useAttach } from './useAttach.tsx';
import { pickedWords } from './picked.ts';
import { ElementList, TypeField } from './ElementChooser.tsx';
import type { Picked } from './Reader.tsx';
import { MenuFrame } from './MenuFrame.tsx';
import { TagText } from './TagText.tsx';

interface Props {
  readonly doc: XmlDocument;
  readonly picked: readonly Picked[];
  readonly at: DOMRect;
  readonly onPick: (ranges: readonly Picked[]) => void;
  readonly onDone: (doc: XmlDocument, key: number) => void;
  readonly onClose: () => void;
  /** 구조 기능을 켰을 때만 있다. */
  readonly onStructure: (() => void) | undefined;
}

const NAMES = STARTER_ELEMENTS.map((e) => e.name);

export function TagMenu({ doc, picked, at, onPick, onDone, onClose, onStructure }: Props) {
  const [spec, setSpec] = useState<TagSpec>();
  const [memo, setMemo] = useState('');
  const { attach, question } = useAttach({ doc, picked, onPick, onDone, onClose });
  const used = usedTags(doc, NAMES);
  const known = [...new Set(used.flatMap((u) => u.spec.type ?? []))];
  const needsType = spec?.element === 'seg' && cleanValue(spec.type ?? '') === '';
  const needsMemo = spec?.element === 'note' && memo.trim() === '';
  const ready = spec !== undefined && !needsType && !needsMemo;

  return (
    <MenuFrame
      label="태그 붙이기"
      at={at}
      words={pickedWords(doc, picked)}
      onClose={onClose}
      other={onStructure && { label: '구조로 묶기', onClick: onStructure }}
    >
      {question ?? (
        <>
          <ManyPicked picked={picked} onPick={onPick} />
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
                if (ready)
                  attach((d, p, i) => addTag(d, { ...spec, ...p, memo: i === 0 ? memo : '' }));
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
    </MenuFrame>
  );
}
