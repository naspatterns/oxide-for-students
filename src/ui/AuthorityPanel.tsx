/** [화면 12-2]의 오른쪽: 전거 표. 대상마다 식별자, 대표 이름, 종류, 묶은 이름들, 설명을 적는다. */
import { useState } from 'react';
import {
  addEntry,
  changeEntry,
  KINDS,
  mergeEntries,
  removeEntry,
  suggestId,
  type Draft,
  type Entry,
  type EntryResult,
} from '../core/authority/authority.ts';
import { countTargets } from '../core/authority/links.ts';
import type { MarkRecord } from '../core/records/records.ts';
import type { XmlDocument } from '../core/xml/tree.ts';

/** 적고 있는 항목. id가 있으면 이미 있는 항목을 고치는 중이다. */
export interface Writing {
  readonly id?: string;
  readonly draft: Draft;
}
interface Props {
  readonly doc: XmlDocument;
  readonly records: readonly MarkRecord[];
  readonly entries: readonly Entry[];
  readonly writing: Writing | undefined;
  readonly onWriting: (w: Writing | undefined) => void;
  readonly onEdit: (doc: XmlDocument, said?: string) => void;
}
const EMPTY: Draft = { id: '', name: '', kind: '인물', names: [], note: '', outside: '' };

export function AuthorityPanel({ doc, records, entries, writing, onWriting, onEdit }: Props) {
  const counts = new Map(countTargets(records, entries).map((t) => [t.id, t.count]));
  if (writing)
    return (
      <EntryForm
        key={`${writing.id ?? ''}/${writing.draft.id}/${writing.draft.name}`}
        doc={doc}
        entries={entries}
        writing={writing}
        count={counts.get(writing.id ?? '') ?? 0}
        onClose={() => onWriting(undefined)}
        onEdit={onEdit}
      />
    );
  return (
    <section className="panel-body" aria-label="전거 표">
      <h3>전거 표 {entries.length}개 항목</h3>
      {entries.length === 0 && (
        <p className="hint">
          왼쪽에서 같은 대상을 가리키는 이름을 골라 “새 항목으로 만들기”를 누르세요. 횟수가 많은
          것부터 하면 표시의 대부분이 연결됩니다.
        </p>
      )}
      <ul className="entries">
        {entries.map((e) => (
          <li key={e.id}>
            <button type="button" onClick={() => onWriting({ id: e.id, draft: e })}>
              <span>
                <b>{e.name}</b> <code>{e.id}</code>
              </span>
              <small>
                {e.kind} · {counts.get(e.id) ?? 0}건
              </small>
              {e.names.length > 0 && <small>묶은 이름: {e.names.join(', ')}</small>}
              {e.note && <small>{e.note}</small>}
            </button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => onWriting({ draft: EMPTY })}>
        빈 항목 만들기
      </button>
    </section>
  );
}

function EntryForm({
  doc,
  entries,
  writing,
  count,
  onClose,
  onEdit,
}: Pick<Props, 'doc' | 'entries' | 'onEdit'> & {
  writing: Writing;
  count: number;
  onClose: () => void;
}) {
  const { id: known, draft: start } = writing;
  const [draft, setDraft] = useState(start);
  /** 식별자를 손으로 적기 전에는 대표 이름을 따라간다. */
  const [ownId, setOwnId] = useState(known !== undefined);
  const [names, setNames] = useState(start.names.join('\n'));
  const [problem, setProblem] = useState<string>();
  const set = (part: Partial<Draft>) => {
    const next = { ...draft, ...part };
    const follow = !ownId && !('id' in part) && next.name.trim() !== '';
    setDraft(follow ? { ...next, id: suggestId(doc, next.name, next.kind) } : next);
    setProblem(undefined);
  };
  const finish = (r: EntryResult, said: string) => {
    if (!r.ok) {
      setProblem(r.message);
      return;
    }
    onEdit(r.doc, said);
    onClose();
  };
  const submit = () => {
    const value = { ...draft, names: names.split('\n') };
    if (known === undefined) finish(addEntry(doc, value), `“${draft.name}” 항목을 만들었습니다.`);
    else
      finish(
        changeEntry(doc, known, value),
        value.id.trim() !== known && count > 0
          ? `식별자를 바꾸고, 연결된 표시 ${count}건도 함께 바꾸었습니다.`
          : '항목을 고쳤습니다.',
      );
  };
  const same = entries.filter((e) => e.id !== known && e.kind === start.kind);
  const kinds = [...new Set([...KINDS, ...entries.map((e) => e.kind)])];
  return (
    <form
      className="panel-body entry-form"
      aria-label="전거 항목"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <button type="button" className="quiet" onClick={onClose}>
        ← 전거 표
      </button>
      <h3>{known === undefined ? '새 항목' : `“${start.name}” 고치기`}</h3>
      <div className="field">
        <label htmlFor="entry-name">대표 이름</label>
        <input
          id="entry-name"
          type="text"
          autoComplete="off"
          value={draft.name}
          onChange={(e) => set({ name: e.target.value })}
        />
      </div>
      <div className="field">
        <label htmlFor="entry-kind">종류</label>
        <input
          id="entry-kind"
          type="text"
          list="entry-kinds"
          autoComplete="off"
          value={draft.kind}
          onChange={(e) => set({ kind: e.target.value })}
        />
        <datalist id="entry-kinds">
          {kinds.map((k) => (
            <option key={k} value={k} />
          ))}
        </datalist>
        <small>인물, 저작, 장소, 집단, 또는 내가 지은 이름</small>
      </div>
      <div className="field">
        <label htmlFor="entry-id">식별자</label>
        <input
          id="entry-id"
          type="text"
          autoComplete="off"
          value={draft.id}
          aria-describedby="entry-id-note"
          onChange={(e) => {
            setOwnId(true);
            set({ id: e.target.value });
          }}
        />
        <small id="entry-id-note">
          {known !== undefined && count > 0
            ? `바꾸면 연결된 표시 ${count}건도 함께 바뀝니다.`
            : '빈칸 없이, 숫자로 시작하지 않게. 이름이 같은 다른 대상은 밑줄로 구별합니다(순자, 순자_책).'}
        </small>
      </div>
      <div className="field">
        <label htmlFor="entry-names">묶은 이름들 (한 줄에 하나)</label>
        <textarea
          id="entry-names"
          rows={3}
          value={names}
          onChange={(e) => {
            setNames(e.target.value);
            setProblem(undefined);
          }}
        />
        <small>
          여기 적은 말로 표시된 것은 한꺼번에 연결됩니다. “선생” 같은 호칭은 적지 않습니다.
        </small>
      </div>
      <div className="field">
        <label htmlFor="entry-note">설명</label>
        <input
          id="entry-note"
          type="text"
          autoComplete="off"
          value={draft.note}
          onChange={(e) => set({ note: e.target.value })}
        />
      </div>
      <div className="field">
        <label htmlFor="entry-outside">바깥의 식별자 (선택)</label>
        <input
          id="entry-outside"
          type="text"
          autoComplete="off"
          value={draft.outside}
          onChange={(e) => set({ outside: e.target.value })}
        />
        <small>국립중앙도서관 전거, 위키데이터의 번호나 주소</small>
      </div>
      {problem && (
        <p className="ask" role="alert">
          {problem}
        </p>
      )}
      <button type="submit" className="primary">
        {known === undefined ? '항목 만들기' : '고친 대로 두기'}
      </button>
      {known !== undefined && (
        <>
          {same.length > 0 && (
            <div className="field">
              <label htmlFor="entry-merge">같은 대상이 두 항목으로 나뉘었다면</label>
              <select
                id="entry-merge"
                value=""
                onChange={(e) =>
                  finish(
                    mergeEntries(doc, known, e.target.value),
                    `“${known}”을(를) “${e.target.value}”에 합쳤습니다. 연결된 표시 ${count}건도 옮겼습니다.`,
                  )
                }
              >
                <option value="">다른 항목에 합치기</option>
                {same.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.id} ({e.name})
                  </option>
                ))}
              </select>
            </div>
          )}
          <button
            type="button"
            className="remove"
            onClick={() => {
              onEdit(
                removeEntry(doc, known),
                `항목을 없앴습니다. 본문의 표시는 그대로이고 연결 ${count}건만 풀렸습니다.`,
              );
              onClose();
            }}
          >
            항목 없애기
          </button>
        </>
      )}
    </form>
  );
}
