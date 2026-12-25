/** [화면 10-5, 11-4] 제안 카드: 한쪽이 제안하고 저자가 확정한다. 짝의 의견과 AI의 제안이 같은 카드이다. */
import { useState, type ReactNode } from 'react';
import {
  apply,
  changedWords,
  decide,
  reopen,
  whereIs,
  type Change,
} from '../core/proposals/apply.ts';
import { locate } from '../core/proposals/locate.ts';
import {
  choiceFor,
  countOf,
  isOpen,
  linesById,
  openCount,
  outcomeOf,
  updateProposal,
  type Aside,
  type Proposal,
  type Result,
  type Round,
} from '../core/proposals/proposal.ts';
import { rulesFor } from '../core/rulebook/rulebook.ts';
import { certLabel } from '../core/schema-table/marks.ts';
import { choiceLabel, choicesOf, type SchemaTable } from '../core/schema-table/table.ts';
import { plainText } from '../core/tei/units.ts';
import type { XmlDocument } from '../core/xml/tree.ts';
import { CertField } from './MarkFields.tsx';
import { RulebookText, type RulebookFile } from './Rulebook.tsx';

/** 고쳐서 받아들이는 중인 구간. 본문에서 끌어 고르면 바뀐다. */
export interface Fixing {
  readonly id: string;
  readonly source: string;
  readonly quote: string;
  readonly start: number;
  readonly end: number;
}
interface Props {
  readonly doc: XmlDocument;
  readonly table: SchemaTable;
  readonly rulebook: RulebookFile | undefined;
  readonly rounds: readonly Round[];
  readonly round: Round | undefined;
  readonly onRound: (id: string) => void;
  /** 지금 펼친 카드. */
  readonly current: string | undefined;
  readonly onCurrent: (id: string | undefined) => void;
  readonly fixing: Fixing | undefined;
  readonly onFixing: (f: Fixing | undefined) => void;
  readonly onEdit: (doc: XmlDocument, rounds: readonly Round[]) => void;
  readonly onSay: (words: string) => void;
  /** 이 묶음에 딸린 단추(기록 꺼내기, 견주어 보기 …). */
  readonly actions?: (round: Round) => ReactNode;
  readonly empty: ReactNode;
  /** 요청문, 가져오기 …. 늘 위에 놓인다. */
  readonly tools?: ReactNode;
}
const ASIDES: readonly Aside[] = [
  '본문에서 찾지 못함',
  '스키마 표에 없는 범주',
  '이미 표시함',
  '되풀이된 제안',
];
const ASIDE_WORDS: Readonly<Record<Aside, { title: string; note: string }>> = {
  '본문에서 찾지 못함': {
    title: '본문에서 찾지 못한 제안',
    note: '본문의 글자를 줄이거나 바꾸어 옮긴 제안입니다. AI가 그럴듯한 말을 지어내기도 한다는 것을 보여 주는 자료이니 함께 기록됩니다.',
  },
  '스키마 표에 없는 범주': {
    title: '스키마 표에 없는 범주의 제안',
    note: '표에 없는 이름을 썼거나, 가리킬 단위를 직접 골라야 하는 범주입니다.',
  },
  '이미 표시함': {
    title: '나도 똑같이 표시한 곳',
    note: '이미 같은 표시가 있어 정할 것이 없습니다.',
  },
  '되풀이된 제안': {
    title: '되풀이된 제안',
    note: '본문에 나오는 수보다 여러 번 적힌 제안입니다.',
  },
};
const PROBLEMS = {
  place: '본문에서 그 구절을 찾지 못했습니다. 본문에서 끌어 다시 골라 주세요.',
  category: '스키마 표에서 그 범주를 찾지 못했습니다. “고쳐서 받아들임”에서 범주를 골라 주세요.',
  gone: '고치자고 한 표시가 이미 없어졌거나 바뀌었습니다.',
  unit: '이 범주는 단위 전체에 붙입니다. 먼저 구조 메뉴로 단위를 묶어 주세요.',
};

export function ProposalPanel(props: Props) {
  const { rounds, round } = props;
  if (!round) {
    return (
      <section className="panel-body proposals" aria-label="제안">
        {props.tools}
        {props.empty}
      </section>
    );
  }
  const cards = round.proposals.filter(isOpen);
  const decided = round.proposals.filter((p) => p.decision);
  const current = cards.find((p) => p.id === props.current) ?? cards[0];
  return (
    <section className="panel-body proposals" aria-label="제안">
      {props.tools}
      {rounds.length > 1 && (
        <div className="field">
          <label htmlFor="round">어느 제안을 볼까요</label>
          <select id="round" value={round.id} onChange={(e) => props.onRound(e.target.value)}>
            {rounds.map((r) => (
              <option key={r.id} value={r.id}>
                {[r.section, r.who, r.way, r.date].filter(Boolean).join(' · ')} (남은 제안{' '}
                {openCount(r)})
              </option>
            ))}
          </select>
        </div>
      )}
      <h3>
        {round.section} · {round.who || (round.by === 'ai' ? 'AI' : '짝')}
        {round.by === 'peer' ? '의 의견' : '의 제안'}
      </h3>
      {round.review && (
        <div className="agreed-box">
          <p>
            규칙서와 일치한 표시{' '}
            <b>
              {round.review.total}건 가운데 {round.review.agreed}건
            </b>
          </p>
          {round.review.unclear && (
            <p>
              <small>규칙서만으로 판단할 수 없었던 구절</small>
              <br />
              {round.review.unclear}
            </p>
          )}
        </div>
      )}
      <p role="status" className="left-count">
        {cards.length > 0 ? (
          <>
            <span className="dashed-sample">점선</span>으로 남은 제안 <b>{cards.length}건</b>
          </>
        ) : (
          <b>모든 제안을 정했습니다.</b>
        )}
      </p>
      <p className="hint counts">
        제안 {round.proposals.length} · 받아들임 {countOf(round, '받아들임')} · 고쳐서{' '}
        {countOf(round, '고쳐서 받아들임')} · 받아들이지 않음 {countOf(round, '받아들이지 않음')} ·
        보류 {countOf(round, '보류')}
      </p>
      <ol className="cards" aria-label="제안 카드">
        {cards.map((p) =>
          p === current ? (
            <Card key={p.id} {...props} round={round} p={p} next={cards[cards.indexOf(p) + 1]} />
          ) : (
            <li key={p.id}>
              <button type="button" className="folded" onClick={() => props.onCurrent(p.id)}>
                <b>{p.category}</b> {p.kind !== '빠뜨림' && `(${p.kind})`} {p.quote}
              </button>
            </li>
          ),
        )}
      </ol>
      {ASIDES.map((a) => {
        const list = round.proposals.filter((p) => p.aside === a);
        if (list.length === 0) return null;
        return (
          <details key={a} className="aside-group" open={a !== '이미 표시함'}>
            <summary>
              {ASIDE_WORDS[a].title} <b>{list.length}건</b>
            </summary>
            <p className="hint">{ASIDE_WORDS[a].note}</p>
            <ul>
              {list.map((p) => (
                <li key={p.id}>
                  <b>{p.category}</b> “{p.quote}”{' '}
                  <small>
                    {p.paragraph && `문단 ${p.paragraph}`} {p.hint}
                  </small>
                  {a === '스키마 표에 없는 범주' && p.range && (
                    <button
                      type="button"
                      className="quiet"
                      onClick={() => {
                        props.onEdit(
                          props.doc,
                          replaceRound(rounds, updateProposal(round, p.id, { aside: undefined })),
                        );
                        props.onCurrent(p.id);
                      }}
                    >
                      카드로 옮겨 범주 고르기
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </details>
        );
      })}
      {decided.length > 0 && (
        <details className="aside-group">
          <summary>정한 제안 {decided.length}건</summary>
          <ul>
            {decided.map((p) => (
              <Decided key={p.id} {...props} round={round} p={p} />
            ))}
          </ul>
        </details>
      )}
      {props.actions && <div className="unit-actions round-actions">{props.actions(round)}</div>}
    </section>
  );
}

const replaceRound = (rounds: readonly Round[], round: Round) =>
  rounds.map((r) => (r.id === round.id ? round : r));

function Decided({ p, round, doc, rounds, ...props }: Props & { round: Round; p: Proposal }) {
  return (
    <li>
      <b>{outcomeOf(p)}</b> {p.category} “{p.quote}”
      {p.decision?.changed && <small> → {p.decision.changed}</small>}
      {p.decision?.reason && <small> ({p.decision.reason})</small>}{' '}
      <button
        type="button"
        className="quiet"
        onClick={() => {
          const r = reopen(doc, p);
          if (!r) {
            props.onSay(
              '붙인 표시가 바뀌었거나 있던 표시를 고친 것입니다. 본문에서 직접 고쳐 주세요.',
            );
            return;
          }
          props.onEdit(r.doc, replaceRound(rounds, updateProposal(round, p.id, r.change)));
          props.onCurrent(p.id);
        }}
      >
        다시 정하기
      </button>
    </li>
  );
}

function Card({
  p,
  round,
  next,
  doc,
  table,
  rounds,
  fixing,
  ...props
}: Props & { round: Round; p: Proposal; next: Proposal | undefined }) {
  const [reason, setReason] = useState('');
  const [category, setCategory] = useState<string>();
  const [cert, setCert] = useState<string>();
  const [crossing, setCrossing] = useState<{ words: string; result: Result; change: Change }>();
  const open = fixing?.id === p.id;
  const line = linesById(doc).get(open ? fixing.source : p.source);
  const choice = choiceFor(table, p.category);
  const label = choice ? choiceLabel({ row: choice.row, type: choice.type }) : p.category;
  const rules = props.rulebook && rulesFor(props.rulebook.text, category ?? label);
  const row = choiceFor(table, category ?? p.category)?.row;

  const settle = (result: Result, change: Change = {}, replace = false) => {
    if (result === '받아들이지 않음') {
      finish(doc, decide(result, reason));
      return;
    }
    const wanted = result === '보류' ? { ...change, cert: 'low' } : change;
    const r = apply(doc, table, p, round.by, round.who, wanted, replace);
    if (!r.ok) {
      if (r.reason === 'crossing') setCrossing({ words: plainText(r.other), result, change });
      else props.onSay(PROBLEMS[r.reason]);
      return;
    }
    finish(
      r.doc,
      decide(
        result,
        reason,
        result === '고쳐서 받아들임' ? changedWords(p, change, table) : '',
        whereIs(r.doc, r.key),
      ),
    );
  };
  const finish = (nextDoc: XmlDocument, decision: Proposal['decision']) => {
    props.onFixing(undefined);
    props.onEdit(nextDoc, replaceRound(rounds, updateProposal(round, p.id, { decision })));
    props.onCurrent(next?.id);
  };
  const startFixing = () => {
    setCrossing(undefined);
    props.onFixing({
      id: p.id,
      source: p.source,
      quote: p.quote,
      start: p.range?.start ?? 0,
      end: p.range?.end ?? 0,
    });
  };
  const known = fixing && line?.text.slice(fixing.start, fixing.end) === fixing.quote;
  const change: Change = {
    ...(open
      ? {
          source: fixing.source,
          quote: fixing.quote,
          range: { start: fixing.start, end: fixing.end },
        }
      : {}),
    ...(category === undefined ? {} : { category }),
    ...(cert === undefined ? {} : { cert }),
  };

  return (
    <li className="proposal-card" aria-label={`제안: ${p.quote}`}>
      <p className="card-kind">
        {round.by === 'peer' ? p.kind : '제안'}
        {p.paragraph && ` · 문단 ${p.paragraph}`}
        {p.kind !== '빠뜨림' && round.by === 'ai' && ` · ${p.kind}가 나와 다름`}
      </p>
      {p.about && (
        <p className="hint">
          있던 표시: <b>{p.about.category}</b> “{line?.text.slice(p.about.start, p.about.end)}”
        </p>
      )}
      <blockquote>{p.quote}</blockquote>
      <dl>
        <div>
          <dt>범주</dt>
          <dd>
            <b>{p.category}</b>
          </dd>
        </div>
        {p.cert && (
          <div>
            <dt>확신</dt>
            <dd>{certLabel(p.cert)}</dd>
          </div>
        )}
        <div>
          <dt>{round.by === 'peer' ? '근거' : '이유'}</dt>
          <dd>{p.reason || '적혀 있지 않습니다'}</dd>
        </div>
      </dl>
      <details className="card-rules" open>
        <summary>규칙서에서 “{category ?? label}” 보기</summary>
        {!(row?.definition && rules?.includes(row.definition)) && (
          <p>{row?.definition || '스키마 표에 정의가 적혀 있지 않습니다.'}</p>
        )}
        {rules ? (
          <RulebookText text={rules} />
        ) : (
          <p className="hint">
            {props.rulebook
              ? '규칙서에 이 범주를 다룬 대목이 없습니다.'
              : '규칙서를 열어 두면 이 범주의 기준이 여기에 나옵니다.'}
          </p>
        )}
      </details>
      {open && fixing && (
        <div className="fixing">
          <div className="field">
            <label htmlFor="fix-quote">구절 (본문에서 끌어 다시 골라도 됩니다)</label>
            <input
              id="fix-quote"
              type="text"
              value={fixing.quote}
              onChange={(e) => {
                const quote = e.target.value;
                const at = line && locate(line.text, quote);
                props.onFixing({
                  ...fixing,
                  quote: at ? line.text.slice(at.start, at.end) : quote,
                  start: at?.start ?? 0,
                  end: at?.end ?? 0,
                });
              }}
            />
            {!known && (
              <small className="hint">이 문단에 글자 그대로 있는 구절이어야 합니다.</small>
            )}
          </div>
          <div className="field">
            <label htmlFor="fix-category">범주</label>
            <select
              id="fix-category"
              value={category ?? label}
              onChange={(e) => setCategory(e.target.value)}
            >
              {!choice && <option value={label}>고르세요</option>}
              {choicesOf(table)
                .filter((c) => c.row.kind === 'values')
                .map((c) => (
                  <option key={choiceLabel(c)}>{choiceLabel(c)}</option>
                ))}
            </select>
          </div>
          <CertField name="fix-cert" value={cert ?? p.cert} onChange={setCert} />
        </div>
      )}
      <div className="field">
        <label htmlFor="decision-reason">이유 한 줄 (없어도 됩니다)</label>
        <input
          id="decision-reason"
          type="text"
          autoComplete="off"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
      </div>
      {crossing && (
        <div className="ask">
          <p>
            이미 붙인 표시 “{crossing.words}”와(과) 엇갈립니다. TEI에서는 두 표시가 엇갈릴 수
            없습니다.
          </p>
          <button type="button" onClick={() => settle(crossing.result, crossing.change, true)}>
            앞의 표시를 떼고 붙이기
          </button>{' '}
          <button type="button" onClick={startFixing}>
            구간 고치기
          </button>
        </div>
      )}
      {open ? (
        <div className="decisions">
          <button
            type="button"
            className="primary"
            disabled={!known}
            onClick={() => {
              if (changedWords(p, change, table)) settle('고쳐서 받아들임', change);
              else props.onSay('아직 바꾼 것이 없습니다. 그대로 두려면 “받아들임”을 누르세요.');
            }}
          >
            고친 대로 받아들임
          </button>
          <button type="button" onClick={() => props.onFixing(undefined)}>
            고치지 않기
          </button>
        </div>
      ) : (
        <>
          <div className="decisions">
            <button type="button" onClick={() => settle('받아들임')}>
              받아들임
            </button>
            <button type="button" onClick={startFixing}>
              고쳐서 받아들임
            </button>
            <button type="button" onClick={() => settle('받아들이지 않음')}>
              받아들이지 않음
            </button>
          </div>
          <button type="button" className="quiet" onClick={() => settle('보류')}>
            아직 정하지 못함: 확신 낮음으로 표시하고 보류
          </button>
        </>
      )}
    </li>
  );
}
