/** 제안 가져오기: 채팅 AI의 답을 붙여 넣는다. */
import { useState } from 'react';
import { readAnswer } from '../core/proposals/answer.ts';
import type { Round } from '../core/proposals/proposal.ts';
import { distinctWay } from '../core/proposals/record.ts';
import { takeAnswer } from '../core/proposals/take.ts';
import { WAYS } from '../core/request/prompt.ts';
import type { SchemaTable } from '../core/schema-table/table.ts';
import { sectionsOrWhole } from '../core/sections/sections.ts';
import type { XmlDocument } from '../core/xml/tree.ts';
import { copyText } from '../platform/files.ts';
import { loadAsk, saveAsk } from '../platform/storage.ts';
import { Dialog } from './Dialog.tsx';
import { today } from './today.ts';

interface Props {
  readonly doc: XmlDocument;
  readonly table: SchemaTable;
  readonly rounds: readonly Round[];
  /** 연습 문서이면 미리 받아 둔 답. */
  readonly sample: string | undefined;
  readonly onRound: (round: Round, words: string) => void;
  /** 붙여 넣은 답의 사본을 남긴다. */
  readonly onKeepAnswer: (section: string, answer: string) => void;
  readonly onSay: (words: string) => void;
  readonly onClose: () => void;
}
const AGAIN = `앞의 답을 다음의 형식으로 다시 적어라. 다른 설명은 덧붙이지 마라.
한 줄에 한 건씩: 문단 번호 | 구절 | 범주 | 확신(높음, 보통, 낮음) | 이유(한 문장)
구절은 본문의 글자를 한 글자도 바꾸지 말고 그대로 옮겨라.`;

export function TakeDialog({ doc, table, ...props }: Props) {
  const [ask, setAsk] = useState(loadAsk);
  const [answer, setAnswer] = useState('');
  const [keep, setKeep] = useState(false);
  const [failed, setFailed] = useState(false);
  const sections = sectionsOrWhole(doc);
  const section = sections.find((s) => s.name === ask.section) ?? sections[0];
  const way = ask.way || WAYS[2].id;
  const read = readAnswer(answer);
  const take = () => {
    if (!section) return;
    if (read.lines.length === 0) {
      setFailed(true);
      return;
    }
    saveAsk({ ...ask, section: section.name, way });
    const about = { section: section.name, who: ask.service.trim(), date: today() };
    const { round, unread } = takeAnswer(doc, table, section, answer, {
      id: crypto.randomUUID(),
      ...about,
      service: about.who,
      way: distinctWay(way, about, props.rounds),
    });
    if (keep) props.onKeepAnswer(section.name, answer);
    const lost = round.proposals.filter((p) => p.aside === '본문에서 찾지 못함').length;
    props.onRound(
      round,
      [
        `제안 ${round.proposals.length}건을 가져왔습니다.`,
        lost > 0 ? `본문에서 찾지 못한 것이 ${lost}건 있습니다.` : '',
        unread.length > 0 ? `형식이 맞지 않아 읽지 못한 줄이 ${unread.length}개 있습니다.` : '',
      ]
        .filter(Boolean)
        .join(' '),
    );
  };
  return (
    <Dialog title="제안 가져오기" onClose={props.onClose} wide>
      <div className="take-fields">
        <div className="field">
          <label htmlFor="take-section">어느 구획의 답인가요</label>
          <select
            id="take-section"
            value={section?.name}
            onChange={(e) => setAsk({ ...ask, section: e.target.value })}
          >
            {sections.map((s) => (
              <option key={s.key}>{s.name}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="take-service">서비스와 모델</label>
          <input
            id="take-service"
            type="text"
            value={ask.service}
            placeholder="채팅창에 보이는 이름 그대로"
            onChange={(e) => setAsk({ ...ask, service: e.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor="take-way">요청 방식</label>
          <input
            id="take-way"
            type="text"
            list="ways"
            value={way}
            onChange={(e) => setAsk({ ...ask, way: e.target.value })}
          />
          <datalist id="ways">
            {[...WAYS.map((w) => w.id), '규칙을 보완한 퓨샷'].map((w) => (
              <option key={w} value={w} />
            ))}
          </datalist>
        </div>
      </div>
      <div className="field">
        <label htmlFor="take-answer">
          채팅 AI의 답을 그대로 붙여 넣으세요 (인사말이 섞여도 됩니다)
        </label>
        <textarea
          id="take-answer"
          rows={10}
          value={answer}
          onChange={(e) => {
            setAnswer(e.target.value);
            setFailed(false);
          }}
        />
        {answer && (
          <small className="hint" role="status">
            제안 {read.lines.length}건을 읽을 수 있습니다.
            {read.unread.length > 0 && ` 읽지 못한 줄: ${read.unread.slice(0, 2).join(' / ')}`}
          </small>
        )}
      </div>
      {failed && (
        <div className="ask">
          <p>
            형식에 맞는 줄이 아직 없습니다. 같은 대화에서 아래의 말로 다시 부탁하면 대개 맞추어
            줍니다.
          </p>
          <pre>{AGAIN}</pre>
          <button
            type="button"
            onClick={() =>
              void copyText(AGAIN).then((ok) =>
                props.onSay(ok ? '다시 부탁하는 말을 복사했습니다.' : '복사하지 못했습니다.'),
              )
            }
          >
            이 말 복사
          </button>
        </div>
      )}
      <label className="check">
        <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} />
        답의 사본도 남기기 (02_주석의 “AI제안_구획번호.md”)
      </label>
      <div className="step-actions">
        {props.sample !== undefined && (
          <button
            type="button"
            onClick={() => {
              setAnswer(props.sample ?? '');
              setAsk({ ...ask, service: ask.service || '견본의 답' });
              setFailed(false);
            }}
          >
            견본의 답 넣기
          </button>
        )}
        <button type="button" className="primary" onClick={take} disabled={answer.trim() === ''}>
          가져오기
        </button>
      </div>
    </Dialog>
  );
}
