/** [화면 11-2] 요청문 만들기: 다섯 부분을 이어 붙인 글을 만들어 복사한다. AI를 부르지 않는다. */
import { useMemo, useState } from 'react';
import type { Round } from '../core/proposals/proposal.ts';
import { askable, makePrompt, SPANS, spanOf, WAYS, type Way } from '../core/request/prompt.ts';
import type { SchemaTable } from '../core/schema-table/table.ts';
import { lettersIn, sectionsOrWhole } from '../core/sections/sections.ts';
import type { XmlDocument } from '../core/xml/tree.ts';
import { copyText } from '../platform/files.ts';
import { loadAsk, saveAsk } from '../platform/storage.ts';
import { PageHead } from './TallyPage.tsx';

interface Props {
  readonly doc: XmlDocument;
  readonly table: SchemaTable;
  readonly rulebook: string;
  readonly rounds: readonly Round[];
  readonly onBack: () => void;
  readonly onTake: () => void;
  readonly onSay: (words: string) => void;
}
const NOTES: Readonly<Record<string, string>> = {
  과제: '무엇을 해 달라는 부탁인지',
  규칙: '스키마 표의 정의와 규칙서',
  예시: '내가 확정한 표시에서 뽑은 것',
  본문: '문단마다 번호를 붙인 글',
  '답의 형식': '도구가 읽을 수 있는 모양',
};

export function PromptPage({ doc, table, ...props }: Props) {
  const [ask, setAsk] = useState(loadAsk);
  const [hideMine, setHideMine] = useState(false);
  const [without, setWithout] = useState<ReadonlySet<string>>(new Set());
  const sections = useMemo(() => sectionsOrWhole(doc), [doc]);
  const section = sections.find((s) => s.name === ask.section) ?? sections[0];
  const way = WAYS.find((w) => w.id === ask.way)?.id ?? '퓨샷';
  const change = (next: Partial<typeof ask>) => {
    const now = { ...ask, ...next };
    setAsk(now);
    saveAsk(now);
  };
  const prompt = useMemo(
    () =>
      section &&
      makePrompt(doc, table, {
        section,
        way,
        hideMine,
        spans: ask.units,
        without,
        rulebook: props.rulebook,
        rounds: props.rounds,
      }),
    [doc, table, section, way, hideMine, ask.units, without, props.rulebook, props.rounds],
  );
  const categories = askable(table);
  if (!section || !prompt) return null;
  const copy = () =>
    void copyText(prompt.text).then((ok) => {
      change({ section: section.name, way });
      props.onSay(
        ok
          ? '요청문을 복사했습니다. 채팅 AI의 새 대화에 붙여 넣고, 돌아온 답을 복사해 “제안 가져오기”에 붙여 넣으세요.'
          : '복사하지 못했습니다. 아래의 글을 끌어 골라 직접 복사해 주세요.',
      );
    });
  return (
    <section className="work-page prompt-page" aria-label="요청문 만들기">
      <PageHead title="요청문 만들기" onBack={props.onBack} />
      {categories.length === 0 && (
        <p className="ask">
          스키마 표에 범주가 없습니다. 범주와 정의가 있어야 AI가 무엇을 찾을지 압니다. “스키마
          표”에서 먼저 적어 주세요.
        </p>
      )}
      <div className="prompt-options">
        <div className="field">
          <label htmlFor="ask-section">제안을 받을 구획</label>
          <select
            id="ask-section"
            value={section.name}
            onChange={(e) => change({ section: e.target.value })}
          >
            {sections.map((s) => (
              <option key={s.key} value={s.name}>{`${s.name} (${lettersIn(s)}자)`}</option>
            ))}
          </select>
        </div>
        <fieldset className="pills">
          <legend>예시의 수</legend>
          {WAYS.map((w) => (
            <label key={w.id} className={way === w.id ? 'on' : ''}>
              <input
                type="radio"
                name="way"
                checked={way === w.id}
                onChange={() => change({ way: w.id satisfies Way })}
              />
              {w.label}
            </label>
          ))}
        </fieldset>
        <label className="check">
          <input
            type="checkbox"
            checked={hideMine}
            onChange={(e) => setHideMine(e.target.checked)}
          />
          이 구획의 내 표시는 숨기고 만들기 (맞혀 보기)
        </label>
        <p className="usable">
          예시로 쓸 수 있는 확정 표시 <b>{prompt.usable}건</b>
          {prompt.usable === 0 && (
            <small className="hint">
              {hideMine
                ? ' 다른 구획에 표시해 둔 것이 있으면 그것이 예시가 됩니다.'
                : ' 표시를 확정할수록 예시가 좋아집니다.'}
            </small>
          )}
        </p>
        <details>
          <summary>범주마다 구간의 단위</summary>
          <div className="spans">
            {categories
              .filter((c) => !c.whole)
              .map((c) => (
                <label key={c.name}>
                  {c.name}{' '}
                  <select
                    value={ask.units[c.name] ?? spanOf(c.row.element)}
                    onChange={(e) => change({ units: { ...ask.units, [c.name]: e.target.value } })}
                  >
                    {SPANS.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
              ))}
          </div>
        </details>
      </div>
      <div className="prompt-actions">
        <button type="button" className="primary" onClick={copy} disabled={categories.length === 0}>
          요청문 복사
        </button>
        <button type="button" onClick={props.onTake}>
          답을 받았어요: 제안 가져오기
        </button>
        <small className="hint">모두 {Array.from(prompt.text).length.toLocaleString()}자</small>
      </div>
      <ol className="prompt-parts" aria-label="요청문의 다섯 부분">
        {prompt.parts.map((p, i) => (
          <li key={p.title} className={`part-${i + 1}`} aria-label={p.title}>
            <h3>
              [{p.title}] <small>{NOTES[p.title]}</small>
            </h3>
            {p.title === '예시' && prompt.examples.length > 0 ? (
              <ul className="examples">
                {prompt.examples.map((e) => (
                  <li key={e.id}>
                    <label className="check">
                      <input
                        type="checkbox"
                        checked={!without.has(e.id)}
                        onChange={(x) => {
                          const next = new Set(without);
                          if (x.target.checked) next.delete(e.id);
                          else next.add(e.id);
                          setWithout(next);
                        }}
                      />
                      <span>{e.text}</span>
                      {e.look !== '확정한 예' && <small className="look">{e.look}</small>}
                    </label>
                  </li>
                ))}
              </ul>
            ) : (
              <pre>{p.text}</pre>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
