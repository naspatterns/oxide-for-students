import { useState } from 'react';
import { canOpenFolder } from '../platform/folder.ts';
import type { Draft } from '../platform/storage.ts';
import { STRUCTURE_SAMPLES, type StructureSample } from '../practice/index.ts';
import { FileButton } from './FileButton.tsx';

interface Props {
  readonly drafts: readonly Draft[];
  readonly onNew: () => void;
  readonly onOpen: (file: File) => void;
  readonly onFolder: () => void;
  readonly onSlowView: () => void;
  readonly onPracticeImport: (kind: 'basic' | 'crossing') => void;
  readonly onPracticeError: () => void;
  readonly onPracticeStructure: (sample: StructureSample) => void;
  readonly onSchema: () => void;
  readonly onPracticeSchema: () => void;
  readonly onPracticeProposals: () => void;
  /** 하다가 만 동료 검토. */
  readonly reviewing: string | undefined;
  readonly onResumeReview: () => void;
  readonly onResume: (draft: Draft) => void;
  readonly onForget: (draft: Draft) => void;
}

export function Start(props: Props) {
  const [sure, setSure] = useState<string>();
  return (
    <main className="start">
      <h1>oXide for Students</h1>
      <p className="lead">구간을 고르고 이름을 누르면, 나의 읽기가 TEI 문서가 됩니다.</p>

      {props.drafts.length > 0 && (
        <section className="resume" aria-label="지난번 작업">
          <h2>저장하지 않은 작업이 남아 있습니다</h2>
          <ul>
            {props.drafts.map((d) => (
              <li key={d.id}>
                <span>
                  <b>{d.name}</b> <small>{new Date(d.time).toLocaleString('ko-KR')}</small>
                </span>
                <button type="button" className="primary" onClick={() => props.onResume(d)}>
                  이어서 하기
                </button>
                {sure === d.id ? (
                  <button type="button" onClick={() => props.onForget(d)}>
                    정말 지우기
                  </button>
                ) : (
                  <button type="button" className="quiet" onClick={() => setSure(d.id)}>
                    지우기
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="start-main" aria-label="시작하기">
        <button type="button" className="big primary" onClick={props.onNew}>
          <b>새 문서 만들기</b>
          <span>기준 텍스트와 형광펜 주석을 불러옵니다</span>
        </button>
        <FileButton
          className="big"
          accept=".xml,.tei,.json"
          label="TEI 파일 열기"
          onFile={props.onOpen}
        >
          <b>TEI 파일 열기</b>
          <span>저장해 둔 파일을 이어서 고칩니다</span>
        </FileButton>
        {canOpenFolder() && (
          <button type="button" className="big" onClick={props.onFolder}>
            <b>프로젝트 폴더 열기</b>
            <span>폴더에서 파일을 찾아 주고 제자리에 저장합니다</span>
          </button>
        )}
      </section>

      <details className="more-start">
        <summary>스키마 표와 동료 검토</summary>
        <ul>
          <li>
            <button type="button" onClick={props.onSchema}>
              스키마 표 적기
            </button>
            <span>나의 범주를 정하면 그것이 태깅 메뉴가 됩니다</span>
          </li>
          <li>
            <FileButton accept=".json" label="짝이 보낸 파일 열기" onFile={props.onOpen}>
              짝이 보낸 파일 열기
            </FileButton>
            <span>검토 꾸러미나 검토 결과. 이 화면에 끌어다 놓아도 됩니다</span>
          </li>
          {props.reviewing !== undefined && (
            <li>
              <button type="button" onClick={props.onResumeReview}>
                하던 검토 이어서 하기
              </button>
              <span>{props.reviewing}</span>
            </li>
          )}
          <li>
            <button type="button" onClick={props.onPracticeSchema}>
              견본 대화로 연습하기
            </button>
            <span>다섯 발언과 세 범주로 스키마 표, 태깅 메뉴, 동료 검토를 해 봅니다</span>
          </li>
        </ul>
      </details>

      <section className="practice" aria-label="연습 자료">
        <h2>공용 지문 「기억과 기록」으로 연습하기</h2>
        <ul>
          <li>
            <button type="button" onClick={props.onSlowView}>
              천천히 보기
            </button>
            <span>주석 한 건이 태그가 되기까지 다섯 단계</span>
          </li>
          <li>
            <button type="button" onClick={() => props.onPracticeImport('basic')}>
              견본 주석 옮기기
            </button>
            <span>주석 열 건으로 대응표를 채워 봅니다</span>
          </li>
          <li>
            <button type="button" onClick={() => props.onPracticeImport('crossing')}>
              겹친 주석 옮기기
            </button>
            <span>엇갈리거나 겹친 구간을 어떻게 할지 골라 봅니다</span>
          </li>
          <li>
            <button type="button" onClick={props.onPracticeError}>
              오류 한 건 고치기
            </button>
            <span>고칠 곳이 한 군데 있는 파일을 엽니다</span>
          </li>
        </ul>
        <h2>견본 「맹자와 순자」로 제안을 검토하고 데이터 만들기</h2>
        <ul>
          <li>
            <button type="button" onClick={props.onPracticeProposals}>
              맹자와 순자 견본
            </button>
            <span>세 문단과 네 범주, 규칙서, AI의 답 한 벌. 채팅 AI 없이도 해 볼 수 있습니다</span>
          </li>
        </ul>
        <h2>견본 네 편으로 글의 구조 나누기</h2>
        <div className="samples">
          {STRUCTURE_SAMPLES.map((s) => (
            <button type="button" key={s.name} onClick={() => props.onPracticeStructure(s)}>
              견본 {s.name}
            </button>
          ))}
          <span>견본을 열면 구조 메뉴와 개요 보기가 함께 켜집니다</span>
        </div>
      </section>
      <p className="promise">파일은 이 컴퓨터에만 있습니다. 어디로도 올리지 않습니다.</p>
      <p className="about">
        자유 소프트웨어(GPL-3.0) · <a href="./LICENSE.txt">라이선스</a> ·{' '}
        <a href="./THIRD-PARTY-NOTICES.txt">함께 쓴 프로그램</a>
      </p>
    </main>
  );
}
