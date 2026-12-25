/** 옆 칸 "태그": 고른 태그를 고치거나 떼고, 고르지 않았을 때는 붙인 태그를 모아 보인다. */
import { useState } from 'react';
import { elementLabel, isInlineTag, STARTER_ELEMENTS } from '../core/tei/elements.ts';
import { changeTag, memoOf, removeTag, setMemo, usedTags } from '../core/tei/tagging.ts';
import { fullText, plainText } from '../core/tei/units.ts';
import { findElement, getAttr, type XmlDocument, type XmlElement } from '../core/xml/tree.ts';
import { ElementList, TypeField } from './ElementChooser.tsx';
import { TagText } from './TagText.tsx';

interface Props {
  readonly doc: XmlDocument;
  readonly selected: number | undefined;
  readonly onSelect: (key: number | undefined) => void;
  readonly onEdit: (doc: XmlDocument, said?: string) => void;
}
const NAMES = STARTER_ELEMENTS.map((e) => e.name);

export function TagPanel({ doc, selected, onSelect, onEdit }: Props) {
  const el = selected === undefined ? undefined : findElement(doc.root, selected);
  if (el && isInlineTag(el.name)) {
    const memo = memoOf(doc, el.key);
    return (
      <TagEditor
        key={`${el.key}/${el.name}/${getAttr(el, 'type') ?? ''}/${memo ? fullText(memo) : ''}`}
        doc={doc}
        el={el}
        memo={memo ? fullText(memo) : ''}
        onSelect={onSelect}
        onEdit={onEdit}
      />
    );
  }
  return <TagList doc={doc} onSelect={onSelect} />;
}

function TagEditor({
  doc,
  el,
  memo,
  onSelect,
  onEdit,
}: {
  doc: XmlDocument;
  el: XmlElement;
  memo: string;
  onSelect: Props['onSelect'];
  onEdit: Props['onEdit'];
}) {
  const type = getAttr(el, 'type') ?? '';
  const [draftType, setDraftType] = useState(type);
  const [draftMemo, setDraftMemo] = useState(memo);
  const spec = { element: el.name, type: draftType };
  const saveType = () => {
    if (draftType !== type) onEdit(changeTag(doc, el.key, spec));
  };
  const known = [...new Set(usedTags(doc, NAMES).flatMap((u) => u.spec.type ?? []))];
  return (
    <section className="panel-body" aria-label="고른 태그">
      <button type="button" className="quiet" onClick={() => onSelect(undefined)}>
        ← 붙인 태그 모두 보기
      </button>
      <h3>
        {elementLabel(el.name)} <TagText element={el.name} type={type || undefined} />
      </h3>
      <blockquote>{plainText(el) || fullText(el)}</blockquote>
      {el.name === 'note' ? (
        <p className="hint">본문에 놓인 주석입니다.</p>
      ) : (
        <>
          <div onBlur={saveType}>
            <TypeField
              id="edit-type"
              spec={spec}
              known={known}
              onChange={setDraftType}
              onEnter={saveType}
            />
          </div>
          <div className="field">
            <label htmlFor="edit-memo">
              메모 <code>note</code>
            </label>
            <textarea
              id="edit-memo"
              rows={3}
              value={draftMemo}
              onChange={(e) => setDraftMemo(e.target.value)}
              onBlur={() => {
                if (draftMemo.trim() !== memo) onEdit(setMemo(doc, el.key, draftMemo));
              }}
            />
          </div>
          <details>
            <summary>다른 요소로 바꾸기</summary>
            <ElementList
              name="edit-element"
              value={el.name}
              withoutNote
              onChange={(element) => onEdit(changeTag(doc, el.key, { element, type: draftType }))}
            />
          </details>
        </>
      )}
      <button
        type="button"
        className="remove"
        onClick={() => {
          onSelect(undefined);
          onEdit(
            removeTag(doc, el.key),
            memo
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

function TagList({ doc, onSelect }: Pick<Props, 'doc' | 'onSelect'>) {
  const used = usedTags(doc, NAMES);
  const total = used.reduce((n, u) => n + u.count, 0);
  return (
    <section className="panel-body" aria-label="붙인 태그">
      <h3>붙인 태그 {total}개</h3>
      {total === 0 && (
        <p className="hint">본문에서 구간을 끌어 고르면 이름을 붙이는 메뉴가 나타납니다.</p>
      )}
      {used.map((u) => (
        <details key={`${u.spec.element}/${u.spec.type ?? ''}`} className="used-group">
          <summary>
            <TagText element={u.spec.element} type={u.spec.type} /> {u.count}
          </summary>
          <ul>
            {u.keys.map((key) => {
              const el = findElement(doc.root, key);
              return el ? (
                <li key={key}>
                  <button type="button" className="quiet" onClick={() => onSelect(key)}>
                    {plainText(el).slice(0, 40)}
                  </button>
                </li>
              ) : null;
            })}
          </ul>
        </details>
      ))}
    </section>
  );
}
