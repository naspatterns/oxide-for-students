/** [화면 11-3] 견주어 보기: 나의 표시와 AI의 제안을 무리로 나누고, 여러 차례의 결과를 나란히 놓는다. */
import { useMemo, type ReactNode } from 'react';
import { outcomeOf, choiceFor, type Proposal, type Round } from '../core/proposals/proposal.ts';
import { face } from '../core/proposals/take.ts';
import { tableLine } from '../core/records/records.ts';
import type { SharedMark } from '../core/review/annotations.ts';
import { choiceLabel, rowFor, type SchemaTable } from '../core/schema-table/table.ts';
import { elementLabel } from '../core/tei/elements.ts';
import type { XmlDocument } from '../core/xml/tree.ts';
import { copyText } from '../platform/files.ts';
import { PageHead } from './TallyPage.tsx';

interface Props {
  readonly doc: XmlDocument;
  readonly table: SchemaTable;
  readonly rounds: readonly Round[];
  readonly round: Round;
  readonly onRound: (id: string) => void;
  readonly onCard: (id: string) => void;
  /** 나의 표시를 본문에서 찾아간다. */
  readonly onMine: (mark: SharedMark) => void;
  readonly onBack: () => void;
  readonly onSay: (words: string) => void;
}
const HEAD = ['요청의 방식', '일치', '조금 다름', '나만', 'AI만', '찾지 못함'];

function Group({ title, note, n, children, look }: GroupProps) {
  return (
    <section className={`face-group ${look}`} aria-label={title}>
      <h3>
        {title} <b>{n}건</b>
      </h3>
      <p className="hint">{note}</p>
      <ul>{children}</ul>
    </section>
  );
}
interface GroupProps {
  readonly title: string;
  readonly note: string;
  readonly n: number;
  readonly look: string;
  readonly children: ReactNode;
}

export function FacePage({ doc, table, round, rounds, ...props }: Props) {
  // 다른 구획의 결과와는 견줄 수 없다. 기록 파일에서 다시 연 것은 그때의 내 표시를 모른다.
  const rows = useMemo(
    () =>
      rounds
        .filter((r) => r.by === 'ai' && !r.restored && r.section === round.section)
        .map((r) => ({ r, f: face(doc, table, r) })),
    [doc, table, rounds, round.section],
  );
  const now = rows.find(({ r }) => r.id === round.id) ?? rows.at(-1);
  const label = (m: SharedMark) => {
    const row = rowFor(table, m);
    return row ? choiceLabel({ row, type: m.type }) : (m.type ?? elementLabel(m.element));
  };
  const name = (r: Round) => [r.way, r.who].filter(Boolean).join(' · ');
  const cells = ({ r, f }: (typeof rows)[number]) => [
    name(r),
    ...[f.both, f.near, f.onlyMine, f.onlyTheirs].map((x) => String(x.length)),
    String(f.missing),
  ];
  const copy = () =>
    void copyText(
      [
        tableLine(HEAD),
        tableLine(HEAD.map(() => '---')),
        ...rows.map((x) => tableLine(cells(x))),
      ].join('\n'),
    ).then((ok) => props.onSay(ok ? '견준 결과의 표를 복사했습니다.' : '복사하지 못했습니다.'));
  const card = (p: Proposal, words: string) => (
    <li key={p.id}>
      <button type="button" onClick={() => props.onCard(p.id)}>
        <b>{choiceFor(table, p.category) ? p.category : `${p.category}(표에 없음)`}</b> {words}
        <small>
          {p.paragraph && `문단 ${p.paragraph} · `}
          {outcomeOf(p)}
        </small>
      </button>
    </li>
  );
  return (
    <section className="work-page face-page" aria-label="견주어 보기">
      <PageHead title={`견주어 보기: ${round.section}`} onBack={props.onBack} />
      {!now ? (
        <p className="hint">
          기록 파일에서 다시 연 제안은 견줄 수 없습니다. 가져올 때의 나의 표시가 파일에 없습니다.
        </p>
      ) : (
        <>
          <div className="wide-table">
            <table aria-label="여러 차례의 결과">
              <thead>
                <tr>
                  {HEAD.map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((x) => (
                  <tr key={x.r.id} aria-current={x === now}>
                    {cells(x).map((c, i) =>
                      i === 0 ? (
                        <th key={i}>
                          <button
                            type="button"
                            className="quiet"
                            onClick={() => props.onRound(x.r.id)}
                          >
                            {c || '이름 없음'}
                          </button>
                        </th>
                      ) : (
                        <td key={i}>{c}</td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            <button type="button" onClick={copy}>
              표 복사
            </button>{' '}
            <span className="hint">
              가져올 때의 나의 표시와 견준 것입니다. 숫자보다, 어긋난 것이 누구의 잘못인지 아니면
              규칙서의 빈틈인지를 보세요.
            </span>
          </p>
          <div className="face-groups">
            <Group
              title="나와 AI가 모두 표시"
              note="같은 자리에 같은 범주로 표시한 것"
              n={now.f.both.length}
              look="both"
            >
              {now.f.both.map((m, i) => (
                <li key={i}>
                  <button type="button" onClick={() => props.onMine(m)}>
                    <b>{label(m)}</b> {m.quote}
                  </button>
                </li>
              ))}
            </Group>
            <Group
              title="나만 표시"
              note="규칙서에 기준이 적혀 있지 않아 AI가 놓쳤을 수 있습니다"
              n={now.f.onlyMine.length}
              look="mine"
            >
              {now.f.onlyMine.map((m, i) => (
                <li key={i}>
                  <button type="button" onClick={() => props.onMine(m)}>
                    <b>{label(m)}</b> {m.quote || '(단위 전체)'}
                  </button>
                </li>
              ))}
            </Group>
            <Group
              title="AI만 제안"
              note="내가 빠뜨렸는지, AI가 지나쳤는지 카드에서 정합니다"
              n={now.f.onlyTheirs.length}
              look="theirs"
            >
              {now.f.onlyTheirs.map((x) => card(x.proposal, x.proposal.quote))}
            </Group>
          </div>
          {now.f.near.length > 0 && (
            <Group
              title="범위나 범주만 다름"
              note="일치로 세지 않습니다"
              n={now.f.near.length}
              look="near"
            >
              {now.f.near.map(({ mine, proposal, pair }) =>
                proposal
                  ? card(
                      proposal,
                      `${proposal.quote} ← 나: ${label(mine) ?? ''} “${mine.quote}” (${pair.kind === 'near-range' ? '범위가 다름' : pair.kind === 'near-subtype' ? '세부 분류가 다름' : '범주가 다름'})`,
                    )
                  : null,
              )}
            </Group>
          )}
        </>
      )}
    </section>
  );
}
