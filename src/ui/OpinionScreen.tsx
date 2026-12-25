/** [화면 10-4] 짝의 구획을 읽고 의견을 다는 화면. 표시는 고칠 수 없고, 규칙서가 곁에 놓인다. */
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  makeOpenResponse,
  openForOpinion,
  OPINION_LIMIT,
  type Opinion,
} from '../core/review/open.ts';
import { writeBundle, type Bundle } from '../core/review/bundle.ts';
import { linesById, type Kind } from '../core/proposals/proposal.ts';
import { recordsOf } from '../core/records/records.ts';
import { readTable } from '../core/schema-table/csv.ts';
import {
  choiceLabel,
  choicesOf,
  EMPTY_TABLE,
  rowFor,
  type Choice,
} from '../core/schema-table/table.ts';
import { download, nameFrom } from '../platform/files.ts';
import { saveReviewing } from '../platform/storage.ts';
import { Reader, type Picked } from './Reader.tsx';
import { RulebookText } from './Rulebook.tsx';

interface Props {
  readonly bundle: Bundle;
  /** 하다가 만 의견(JSON). */
  readonly draft: string | undefined;
  readonly nickname: string;
  readonly onNickname: (name: string) => void;
  readonly backLabel: string;
  readonly onBack: () => void;
  readonly onSay: (words: string) => void;
}
interface Draft {
  readonly opinions: readonly Opinion[];
  readonly agreed: string;
  readonly unclear: string;
}
const readDraft = (text: string | undefined): Draft => {
  try {
    const d = JSON.parse(text ?? '') as Partial<Draft>;
    if (Array.isArray(d.opinions))
      return { opinions: d.opinions, agreed: d.agreed ?? '', unclear: d.unclear ?? '' };
  } catch {
    // 처음이거나 다른 방식의 검토이다.
  }
  return { opinions: [], agreed: '', unclear: '' };
};
const KINDS: readonly { readonly kind: Kind; readonly note: string }[] = [
  { kind: '빠뜨림', note: '규칙서대로라면 표시해야 하는데 표시되지 않은 구절' },
  { kind: '범주', note: '표시는 되어 있으나 다른 범주여야 하는 것' },
  { kind: '범위', note: '구간의 시작이나 끝이 규칙서와 다른 것' },
];

export function OpinionScreen({ bundle, ...props }: Props) {
  const opened = useMemo(() => openForOpinion(bundle), [bundle]);
  const [draft, setDraft] = useState(() => readDraft(props.draft));
  const table = useMemo(() => {
    const r = readTable(bundle.schemaTable ?? '');
    return r.ok ? r.table : EMPTY_TABLE;
  }, [bundle]);
  const doc = opened?.doc;
  const records = useMemo(() => (doc ? recordsOf(doc, table) : []), [doc, table]);
  const [kind, setKind] = useState<Kind>('빠뜨림');
  const [picked, setPicked] = useState<Picked>();
  const [selected, setSelected] = useState<number>();
  const [choice, setChoice] = useState('');
  const [basis, setBasis] = useState('');
  const agreedField = useRef<HTMLInputElement>(null);
  const total = opened?.marks ?? 0;

  useEffect(() => {
    const timer = window.setTimeout(
      () =>
        saveReviewing({
          id: bundle.id,
          request: writeBundle(bundle),
          xml: JSON.stringify(draft),
        }),
      300,
    );
    return () => window.clearTimeout(timer);
  }, [bundle, draft]);
  if (!doc) return null;

  const lines = linesById(doc);
  const lineOf = (key: number | undefined) => [...lines].find(([, u]) => u.el.key === key);
  const pickedLine = lineOf(picked?.unitKey);
  const words = picked && pickedLine?.[1].text.slice(picked.start, picked.end).trim();
  const record = records.find((r) => r.mark.key === selected && r.start !== undefined);
  const choices = choicesOf(table).filter((c) => c.row.kind === 'values');
  const wanted: Choice | undefined = choices.find((c) => choiceLabel(c) === choice);
  const ready =
    basis.trim() !== '' &&
    (kind === '빠뜨림'
      ? Boolean(words) && wanted !== undefined
      : kind === '범주'
        ? record !== undefined && wanted !== undefined && choice !== record.category
        : record !== undefined && Boolean(words));

  const add = () => {
    let opinion: Opinion | undefined;
    const type = (c: Choice) => (c.type ? { type: c.type } : {});
    const about = record && {
      element: record.mark.element,
      start: record.start ?? 0,
      end: record.end ?? 0,
    };
    if (kind === '범주' && record && wanted && about) {
      opinion = {
        kind,
        source: record.lineId,
        start: about.start,
        end: about.end,
        quote: record.quote,
        element: wanted.row.element,
        ...type(wanted),
        basis: basis.trim(),
        about,
      };
    } else if (picked && pickedLine && words) {
      const start = pickedLine[1].text.indexOf(words, picked.start);
      const place = { source: pickedLine[0], start, end: start + words.length, quote: words };
      if (kind === '빠뜨림' && wanted)
        opinion = {
          kind,
          ...place,
          element: wanted.row.element,
          ...type(wanted),
          basis: basis.trim(),
        };
      else if (kind === '범위' && record && about) {
        if (record.lineId !== place.source) {
          props.onSay('범위는 같은 문단 안에서 다시 골라 주세요.');
          return;
        }
        opinion = {
          kind,
          ...place,
          element: record.mark.element,
          ...(record.mark.type ? { type: record.mark.type } : {}),
          ...(record.mark.subtype ? { subtype: record.mark.subtype } : {}),
          basis: basis.trim(),
          about,
        };
      }
    }
    if (!opinion) return;
    setDraft({ ...draft, opinions: [...draft.opinions, opinion] });
    setPicked(undefined);
    setSelected(undefined);
    setBasis('');
    setChoice('');
  };
  const agreed = Number(draft.agreed);
  const counted =
    draft.agreed.trim() !== '' && Number.isInteger(agreed) && agreed >= 0 && agreed <= total;
  const send = () => {
    if (!counted) {
      agreedField.current?.focus();
      props.onSay(`규칙서와 일치한 표시의 수를 먼저 적어 주세요(0에서 ${total}까지).`);
      return;
    }
    const response = makeOpenResponse(
      bundle,
      draft.opinions,
      { agreed, total, unclear: draft.unclear.trim() },
      props.nickname.trim(),
      new Date().toISOString(),
    );
    const name = ['검토결과', bundle.document.title, bundle.document.section ?? '', props.nickname]
      .map(nameFrom)
      .filter(Boolean)
      .join('_');
    download(`${name}.json`, writeBundle(response), 'application/json');
    props.onSay(`${name}.json을 내려받았습니다. 이 파일을 짝에게 돌려주세요.`);
  };
  const nameFor = (o: Opinion) =>
    choices.find((c) => c.row.element === o.element && c.type === o.type);

  return (
    <div className="editor opinion">
      <header className="topbar" data-keep-pick="">
        <button type="button" className="quiet" onClick={props.onBack}>
          {props.backLabel}
        </button>
        <div className="doc-name">
          <b>
            {bundle.from ? `${bundle.from}의 부탁: ` : '짝의 부탁: '}
            {bundle.document.section}
          </b>
          <small>{bundle.document.title} · 표시는 고쳐지지 않습니다. 의견만 답니다.</small>
        </div>
        <input
          type="text"
          className="nickname"
          aria-label="내 이름이나 별명"
          placeholder="내 이름이나 별명"
          value={props.nickname}
          onChange={(e) => props.onNickname(e.target.value)}
        />
        <button type="button" className="primary" onClick={send}>
          검토 결과 내보내기
        </button>
      </header>
      <main className="page">
        <div className="agreed-form">
          <label>
            규칙서와 일치한 표시 <b>{total}건</b> 가운데{' '}
            <input
              ref={agreedField}
              type="text"
              inputMode="numeric"
              aria-label="규칙서와 일치한 표시의 수"
              value={draft.agreed}
              onChange={(e) => setDraft({ ...draft, agreed: e.target.value })}
            />
            건
          </label>
          {!counted && <small className="hint"> 이 칸을 적어야 결과를 내보낼 수 있습니다.</small>}
        </div>
        <Reader
          doc={doc}
          selected={selected}
          picked={picked ? [picked] : []}
          problems={new Set()}
          labels
          nameFor={(m) => rowFor(table, m)?.name}
          onSelect={(key) => {
            if (kind === '빠뜨림') setKind('범주');
            setSelected(key);
          }}
          onPick={(ranges) => {
            if (kind === '범주') setKind(selected === undefined ? '빠뜨림' : '범위');
            setPicked(ranges[0]);
          }}
        />
      </main>
      <aside className="side" data-keep-pick="">
        <section className="opinion-rules" aria-label="짝의 규칙서">
          <h3>{bundle.guide ? bundle.guide.name : '짝의 범주'}</h3>
          {bundle.guide ? (
            <RulebookText text={bundle.guide.text} />
          ) : (
            <p className="hint">규칙서 없이 왔습니다. 아래 정의를 보고 판단해 주세요.</p>
          )}
          <details open={!bundle.guide}>
            <summary>스키마 표의 정의</summary>
            <dl className="definitions">
              {table.rows.map((r) => (
                <div key={r.id}>
                  <dt>{r.name}</dt>
                  <dd>{r.definition || '정의가 적혀 있지 않습니다.'}</dd>
                </div>
              ))}
            </dl>
          </details>
        </section>
        <section className="opinion-form" aria-label="의견 달기">
          <h3>의견 {draft.opinions.length}건</h3>
          {draft.opinions.length > OPINION_LIMIT && (
            <p className="ask">
              의견이 다섯 건을 넘었습니다. 짝이 하나씩 깊이 살필 수 있게 중요한 것부터 다섯 건을
              권합니다. 그대로 두어도 됩니다.
            </p>
          )}
          <ul className="opinions" aria-label="단 의견">
            {draft.opinions.map((o, i) => {
              const c = nameFor(o);
              return (
                <li key={i}>
                  <b>{o.kind}</b> “{o.quote}” → {c ? choiceLabel(c) : (o.type ?? o.element)}
                  <small> {o.basis}</small>{' '}
                  <button
                    type="button"
                    className="quiet"
                    aria-label={`의견 ${i + 1} 빼기`}
                    onClick={() =>
                      setDraft({ ...draft, opinions: draft.opinions.filter((_, k) => k !== i) })
                    }
                  >
                    빼기
                  </button>
                </li>
              );
            })}
          </ul>
          <fieldset className="pills">
            <legend>의견의 종류</legend>
            {KINDS.map((k) => (
              <label key={k.kind} className={kind === k.kind ? 'on' : ''}>
                <input
                  type="radio"
                  name="opinion-kind"
                  checked={kind === k.kind}
                  onChange={() => setKind(k.kind)}
                />
                {k.kind}
              </label>
            ))}
          </fieldset>
          <p className="hint">{KINDS.find((k) => k.kind === kind)?.note}</p>
          {kind !== '빠뜨림' && (
            <p>
              있던 표시:{' '}
              {record ? (
                <>
                  <b>{record.category}</b> “{record.quote}”
                </>
              ) : (
                <span className="hint">본문에서 표시를 눌러 고르세요</span>
              )}
            </p>
          )}
          {kind !== '범주' && (
            <p className="chosen">
              {kind === '범위' ? '제안하는 구간' : '구간'}:{' '}
              {words ? <b>“{words}”</b> : <span className="hint">본문에서 끌어 고르세요</span>}
            </p>
          )}
          {kind !== '범위' && (
            <div className="field">
              <label htmlFor="opinion-category">제안하는 범주</label>
              <select
                id="opinion-category"
                value={choice}
                onChange={(e) => setChoice(e.target.value)}
              >
                <option value="">고르세요</option>
                {choices.map((c) => (
                  <option key={choiceLabel(c)}>{choiceLabel(c)}</option>
                ))}
              </select>
            </div>
          )}
          <div className="field">
            <label htmlFor="opinion-basis">규칙서의 근거</label>
            <textarea
              id="opinion-basis"
              rows={2}
              value={basis}
              placeholder="규칙서의 어느 문장에 따르면 그런가요"
              onChange={(e) => setBasis(e.target.value)}
            />
          </div>
          <button type="button" disabled={!ready} onClick={add}>
            의견 더하기
          </button>
          <div className="field unclear">
            <label htmlFor="opinion-unclear">규칙서만으로 판단할 수 없었던 구절</label>
            <textarea
              id="opinion-unclear"
              rows={2}
              value={draft.unclear}
              onChange={(e) => setDraft({ ...draft, unclear: e.target.value })}
            />
          </div>
        </section>
      </aside>
    </div>
  );
}
