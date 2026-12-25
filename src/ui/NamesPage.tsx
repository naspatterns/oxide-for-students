/** [화면 12-2]의 왼쪽: 이름 모아 보기. 표시된 구절을 글자가 같은 것끼리 모아 묶고 연결한다. */
import { useState } from 'react';
import {
  changeEntry,
  kindFor,
  suggestId,
  type Draft,
  type Entry,
} from '../core/authority/authority.ts';
import { linkAll, namesIn, ownersOf, unlinked, type NameGroup } from '../core/authority/links.ts';
import type { MarkRecord } from '../core/records/records.ts';
import { canLink } from '../core/tei/elements.ts';
import { unitsOf } from '../core/tei/units.ts';
import type { XmlDocument } from '../core/xml/tree.ts';
import { LinkField } from './LinkField.tsx';
import { PageHead } from './TallyPage.tsx';

interface Props {
  readonly doc: XmlDocument;
  readonly records: readonly MarkRecord[];
  readonly entries: readonly Entry[];
  readonly category: string | undefined;
  readonly onCategory: (name: string) => void;
  /** 고른 이름들로 새 항목을 적기 시작한다. */
  readonly onNew: (draft: Draft) => void;
  /** 본문에서 이 자리들을 차례로 본다. */
  readonly onTour: (keys: readonly number[], at: number) => void;
  readonly onEdit: (doc: XmlDocument, said?: string) => void;
  readonly onBack: () => void;
  readonly onSay: (words: string) => void;
}

export function NamesPage({ doc, records, entries, onEdit, ...props }: Props) {
  const [chosen, setChosen] = useState<readonly string[]>([]);
  const [opened, setOpened] = useState<string>();
  const [onlyLeft, setOnlyLeft] = useState(false);
  const spans = records.filter((r) => r.quote !== '');
  const categories = [...new Set(spans.map((r) => r.category))];
  const first = spans.find((r) => canLink(r.mark.element))?.category ?? categories[0];
  const category =
    props.category && categories.includes(props.category) ? props.category : (first ?? '');
  const groups = namesIn(records, category);
  const picked = groups.filter((g) => chosen.includes(g.name));
  const left = unlinked(records);
  const ready = linkAll(doc, records).linked;
  const lines = new Map(unitsOf(doc).map((u) => [u.el.key, u.text]));

  const make = () => {
    const [top] = picked;
    if (!top) return;
    const kind = kindFor(top.records[0]?.mark.element ?? '', category);
    props.onNew({
      id: suggestId(doc, top.name, kind),
      name: top.name,
      kind,
      names: picked.slice(1).map((g) => g.name),
      note: '',
      outside: '',
    });
    setChosen([]);
  };
  const addTo = (id: string) => {
    const entry = entries.find((e) => e.id === id);
    if (!entry) return;
    const r = changeEntry(doc, id, {
      ...entry,
      names: [...entry.names, ...picked.map((g) => g.name)],
    });
    if (r.ok) {
      onEdit(r.doc, `“${entry.name}” 항목에 이름 ${picked.length}개를 묶었습니다.`);
      setChosen([]);
    } else props.onSay(r.message);
  };
  const connect = () => {
    const r = linkAll(doc, records);
    onEdit(
      r.doc,
      `${r.linked}건을 연결했습니다. 연결되지 않은 표시가 ${left.length - r.linked}건 남았습니다.`,
    );
    setOnlyLeft(true);
  };

  const place = (r: MarkRecord, keys: readonly number[], i: number) => {
    const text = lines.get(r.line) ?? '';
    const from = r.start ?? 0;
    const to = r.end ?? 0;
    const owners = r.targets.length === 0 ? ownersOf(entries, r) : [];
    return (
      <li key={r.mark.key}>
        <button type="button" className="place" onClick={() => props.onTour(keys, i)}>
          {from > 18 && '…'}
          {text.slice(Math.max(0, from - 18), from)}
          <mark>{r.quote}</mark>
          {text.slice(to, to + 18)}
          {to + 18 < text.length && '…'}
          <small>
            {[r.section, r.paragraph && `문단 ${r.paragraph}`, r.speaker]
              .filter(Boolean)
              .join(' · ')}
          </small>
        </button>
        <LinkField doc={doc} entries={entries} record={r} onEdit={onEdit} />
        {owners.length > 1 && (
          <small>
            {owners.map((e) => e.id).join(', ')}에 모두 묶인 이름입니다. 문맥을 읽고 골라 주세요.
          </small>
        )}
      </li>
    );
  };
  const places = (list: readonly MarkRecord[]) => {
    const keys = list.map((r) => r.mark.key);
    return <ol className="places">{list.map((r, i) => place(r, keys, i))}</ol>;
  };
  const state = (g: NameGroup) => {
    const ids = [...new Set(g.records.flatMap((r) => r.targets))];
    const open = g.records.filter((r) => r.targets.length === 0).length;
    if (open === 0) return `→ ${ids.join(', ')}`;
    const owners = [...new Set(g.records.flatMap((r) => ownersOf(entries, r).map((e) => e.id)))];
    if (ids.length > 0) return `→ ${ids.join(', ')} (${open}건은 아직)`;
    return owners.length > 0 ? `${owners.join(', ')}에 묶임` : '';
  };

  return (
    <section className="work-page names-page" aria-label="이름 모아 보기">
      <PageHead title="이름 모아 보기" onBack={props.onBack} />
      {groups.length === 0 ? (
        <p className="hint">
          아직 본문에 붙인 표시가 없습니다. 이름을 표시한 뒤에 오면 글자가 같은 것끼리 모아 보여
          줍니다.
        </p>
      ) : (
        <>
          <div className="names-tools">
            <button type="button" className="primary" disabled={ready === 0} onClick={connect}>
              한꺼번에 연결하기{ready > 0 && ` (${ready}건)`}
            </button>
            <button type="button" aria-pressed={onlyLeft} onClick={() => setOnlyLeft(!onlyLeft)}>
              연결되지 않은 표시 {left.length}건
            </button>
          </div>
          {onlyLeft ? (
            <section aria-label="연결되지 않은 표시">
              {left.length === 0 ? (
                <p>모두 연결했습니다.</p>
              ) : (
                <p className="hint">
                  누르면 본문의 그 자리로 갑니다. 문맥을 읽고 대상을 골라 주세요. 연결하지 않기로
                  했다면 그 표시의 메모에 이유를 적어 둡니다.
                </p>
              )}
              {places(left)}
              <button type="button" onClick={() => setOnlyLeft(false)}>
                이름 목록 보기
              </button>
            </section>
          ) : (
            <>
              <div className="field">
                <label htmlFor="names-category">모아 볼 범주</label>
                <select
                  id="names-category"
                  value={category}
                  onChange={(e) => {
                    props.onCategory(e.target.value);
                    setChosen([]);
                    setOpened(undefined);
                  }}
                >
                  {categories.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <p className="hint">
                같은 대상을 가리키는 이름을 골라 한 항목으로 묶습니다. 횟수를 누르면 본문의 자리가
                나옵니다.
              </p>
              <ul className="names" aria-label="표시된 구절">
                {groups.map((g) => (
                  <li key={g.name}>
                    <div className="name-row">
                      <label>
                        <input
                          type="checkbox"
                          checked={chosen.includes(g.name)}
                          onChange={(e) =>
                            setChosen(
                              e.target.checked
                                ? [...chosen, g.name]
                                : chosen.filter((n) => n !== g.name),
                            )
                          }
                        />
                        {g.name}
                      </label>
                      <small>{state(g)}</small>
                      <button
                        type="button"
                        aria-expanded={opened === g.name}
                        aria-label={`${g.name} ${g.records.length}건 보기`}
                        onClick={() => setOpened(opened === g.name ? undefined : g.name)}
                      >
                        {g.records.length}건
                      </button>
                    </div>
                    {opened === g.name && places(g.records)}
                  </li>
                ))}
              </ul>
              <div className="names-tools picked-names">
                <button type="button" disabled={picked.length === 0} onClick={make}>
                  {picked.length > 1
                    ? `고른 이름 ${picked.length}개를 새 항목으로 묶기`
                    : '새 항목으로 만들기'}
                </button>
                {entries.length > 0 && (
                  <select
                    aria-label="고른 이름을 이미 있는 항목에 묶기"
                    disabled={picked.length === 0}
                    value=""
                    onChange={(e) => addTo(e.target.value)}
                  >
                    <option value="">이미 있는 항목에 묶기</option>
                    {entries.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.id} · {e.kind}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </>
          )}
        </>
      )}
    </section>
  );
}
