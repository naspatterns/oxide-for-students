/** [화면 10-1] 찾기: 빠뜨린 것이 없는지 낱말로 되짚는다. 본문을 바꾸는 일은 하지 않는다. */
import { useEffect, useMemo } from 'react';
import { categoriesIn, tableLine, type MarkRecord } from '../core/records/records.ts';
import type { SchemaTable } from '../core/schema-table/table.ts';
import { find, isMarked, likelyCategory, type Hit } from '../core/search/search.ts';
import { sectionsOf } from '../core/sections/sections.ts';
import type { XmlDocument } from '../core/xml/tree.ts';
import { hitId, type FindState } from './findState.ts';
import { copyText } from '../platform/files.ts';

interface Props {
  readonly doc: XmlDocument;
  readonly table: SchemaTable;
  readonly records: readonly MarkRecord[];
  readonly state: FindState;
  readonly onState: (s: FindState) => void;
  readonly onHits: (hits: readonly Hit[]) => void;
  readonly onMark: (hit: Hit, at: DOMRect) => void;
  readonly onSay: (words: string) => void;
}

export function FindPanel({ doc, table, records, state, onState, onHits, ...props }: Props) {
  const found = useMemo(
    () => find(doc, state.query, records, sectionsOf(doc), state.regex),
    [doc, records, state.query, state.regex],
  );
  const hits = useMemo(() => (found.ok ? found.hits : []), [found]);
  useEffect(() => onHits(hits), [hits, onHits]);
  const category = state.category ?? likelyCategory(hits) ?? '';
  const marked = hits.filter((h) => isMarked(h, category)).length;
  const shown = state.only ? hits.filter((h) => !isMarked(h, category)) : hits;
  const query = state.query.trim();
  return (
    <section className="panel-body find" aria-label="찾기">
      <div className="field">
        <label htmlFor="find-words">본문에서 찾을 말</label>
        <input
          id="find-words"
          type="text"
          autoComplete="off"
          value={state.query}
          onChange={(e) =>
            onState({ ...state, query: e.target.value, at: undefined, category: undefined })
          }
        />
      </div>
      <label className="check">
        <input
          type="checkbox"
          checked={state.regex}
          onChange={(e) => onState({ ...state, regex: e.target.checked })}
        />
        정규 표현식으로 찾기
      </label>
      {!found.ok && <p className="hint">{found.message}</p>}
      {found.ok && query !== '' && (
        <>
          <p className="found-count" role="status">
            {hits.length === 0 ? (
              '본문에 없는 말입니다.'
            ) : (
              <>
                <b>
                  {hits.length}건 가운데 {marked}건 표시됨
                </b>
                {category && ` (${category})`}
              </>
            )}
          </p>
          {hits.length > 0 && (
            <>
              <div className="field">
                <label htmlFor="find-category">어느 범주로 표시되었는지</label>
                <select
                  id="find-category"
                  value={category}
                  onChange={(e) => onState({ ...state, category: e.target.value })}
                >
                  <option value="">아무 범주나</option>
                  {categoriesIn(records, table).map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <label className="check">
                <input
                  type="checkbox"
                  checked={state.only}
                  onChange={(e) => onState({ ...state, only: e.target.checked })}
                />
                표시되지 않은 것만 보기
              </label>
              <ol className="hits" aria-label="찾은 결과">
                {shown.map((h) => {
                  const yes = isMarked(h, category);
                  const names = [...new Set(h.records.map((r) => r.category))];
                  return (
                    <li key={hitId(h)} className={yes ? 'marked' : 'unmarked'}>
                      <button
                        type="button"
                        aria-current={state.at === hitId(h)}
                        onClick={() => onState({ ...state, at: hitId(h) })}
                      >
                        <span className="hit-words">
                          {h.before}
                          <mark>{h.words}</mark>
                          {h.after}
                        </span>
                        <small>
                          {[h.section, h.paragraph && `문단 ${h.paragraph}`]
                            .filter(Boolean)
                            .join(' · ')}{' '}
                          <span className={yes ? 'state yes' : 'state'}>
                            {yes ? '표시됨' : '표시되지 않음'}
                            {names.length > 0 && `: ${names.join(', ')}${yes ? '' : ' 안'}`}
                          </span>
                        </small>
                      </button>
                      {!yes && state.at === hitId(h) && (
                        <button
                          type="button"
                          className="primary"
                          onClick={(e) => props.onMark(h, e.currentTarget.getBoundingClientRect())}
                        >
                          표시하기
                        </button>
                      )}
                    </li>
                  );
                })}
              </ol>
              {shown.length === 0 && <p className="hint">모두 표시되었습니다.</p>}
              <button
                type="button"
                onClick={() =>
                  void copyText(tableLine([query, String(hits.length), String(marked), ''])).then(
                    (ok) =>
                      props.onSay(
                        ok
                          ? '찾은 표현, 찾은 건수, 표시된 건수를 복사했습니다. 조치를 이어 적으세요.'
                          : '복사하지 못했습니다.',
                      ),
                  )
                }
              >
                점검 기록 한 줄 복사
              </button>
            </>
          )}
        </>
      )}
      {query === '' && (
        <p className="hint">
          이름이나 낱말을 적으면 본문의 모든 자리와, 이미 표시했는지를 보여 줍니다.
        </p>
      )}
    </section>
  );
}
