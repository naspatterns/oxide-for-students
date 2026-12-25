/** 표시 하나를 전거의 항목에 연결한다. 여러 대상을 함께 가리키는 말이면 여럿을 고른다. */
import { setLinks, suits, type Entry } from '../core/authority/authority.ts';
import type { MarkRecord } from '../core/records/records.ts';
import { canLink } from '../core/tei/elements.ts';
import type { XmlDocument } from '../core/xml/tree.ts';

interface Props {
  readonly doc: XmlDocument;
  readonly entries: readonly Entry[];
  readonly record: MarkRecord;
  readonly onEdit: (doc: XmlDocument, said?: string) => void;
}

export function LinkField({ doc, entries, record, onEdit }: Props) {
  const { targets, mark, quote } = record;
  if (!canLink(mark.element))
    return (
      <p className="hint">
        <code>{mark.element}</code> 요소에는 식별자를 적는 자리(<code>ref</code>)가 없어 전거의
        항목과 연결하지 않습니다.
      </p>
    );
  const set = (ids: readonly string[]) => onEdit(setLinks(doc, mark.key, ids));
  const rest = entries.filter((e) => !targets.includes(e.id));
  // 종류가 맞는 것부터. 다른 종류도 고를 수는 있다.
  const sorted = [
    ...rest.filter((e) => suits(e.kind, mark.element)),
    ...rest.filter((e) => !suits(e.kind, mark.element)),
  ];
  return (
    <div className="link-field">
      <span>가리키는 대상</span>
      {targets.map((id) => (
        <span key={id} className="chip">
          {id}
          <button
            type="button"
            aria-label={`${id} 연결 풀기`}
            onClick={() => set(targets.filter((t) => t !== id))}
          >
            ×
          </button>
        </span>
      ))}
      {entries.length === 0 ? (
        <small>아직 전거의 항목이 없습니다.</small>
      ) : (
        sorted.length > 0 && (
          <select
            aria-label={`“${quote}”이(가) 가리키는 대상`}
            value=""
            onChange={(e) => set([...targets, e.target.value])}
          >
            <option value="">{targets.length > 0 ? '하나 더 고르기' : '항목 고르기'}</option>
            {sorted.map((e) => (
              <option key={e.id} value={e.id}>
                {e.id === e.name ? e.id : `${e.id} (${e.name})`} · {e.kind}
              </option>
            ))}
          </select>
        )
      )}
    </div>
  );
}
