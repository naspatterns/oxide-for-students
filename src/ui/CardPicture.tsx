/** 원리 카드의 그림 한 컷. 공용 지문의 실제 구절과 실제 순번을 쓴다. */
import type { ReactNode } from 'react';
import { TagText } from './TagText.tsx';

const QUOTE = '기록은 기억을 지키는 것인가';
const BEFORE = '그렇다면 ';
const AFTER = ', 아니면';

const Slip = ({ children }: { children: ReactNode }) => <div className="slip">{children}</div>;
const Painted = () => (
  <p className="line">
    {BEFORE}
    <mark className="yellow">{QUOTE}</mark>
    {AFTER}
  </p>
);
const Tagged = ({ name = '물음' }: { name?: string }) => (
  <p className="line">
    {BEFORE}
    <TagText element="seg" type={name} />
    {QUOTE}
    <code className="tag-text">&lt;/seg&gt;</code>
    {AFTER}
  </p>
);

export function CardPicture({ number }: { number: number }) {
  return (
    <div className={`picture picture-${number}`} aria-hidden="true">
      {picture(number)}
    </div>
  );
}

function picture(number: number): ReactNode {
  switch (number) {
    case 1:
      return (
        <>
          <Painted />
          <Slip>
            문서: 기억과 기록 / 시작: 131번째 글자 / 끝: 145번째 글자 / 색: 노랑 / 메모: 핵심 물음 /
            누가: 김○○ / 언제: 3월 25일
          </Slip>
        </>
      );
    case 2:
      return (
        <div className="side-by-side">
          <div>
            <Slip>시작 28 · 끝 46 · 노랑</Slip>
            <Slip>시작 131 · 끝 145 · 노랑</Slip>
            <Slip>시작 331 · 끝 336 · 분홍</Slip>
          </div>
          <span className="arrow">→</span>
          <table>
            <thead>
              <tr>
                <th>시작</th>
                <th>끝</th>
                <th>색</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>28</td>
                <td>46</td>
                <td>노랑</td>
              </tr>
              <tr>
                <td>131</td>
                <td>145</td>
                <td>노랑</td>
              </tr>
              <tr>
                <td>331</td>
                <td>336</td>
                <td>분홍</td>
              </tr>
            </tbody>
          </table>
        </div>
      );
    case 3:
      return (
        <div className="side-by-side">
          <div>
            <p className="line">
              {BEFORE}
              {QUOTE}
              {AFTER}
            </p>
            <Slip>131번째–145번째 글자, 노랑</Slip>
          </div>
          <Tagged />
        </div>
      );
    case 4:
      return (
        <div className="side-by-side">
          <div>
            <mark className="yellow">노랑: 핵심 주장</mark>
            <mark className="pink">분홍: 모르는 말</mark>
          </div>
          <span className="arrow">→ 대응표 →</span>
          <div>
            <TagText element="seg" type="주장" />
            <TagText element="term" />
          </div>
        </div>
      );
    case 5:
      return (
        <>
          {['주장', '핵심', '노랑'].map((n) => (
            <p className="line faint" key={n}>
              <TagText element={n} />
              적는다는 것은 고르는 일이기도 하다
            </p>
          ))}
          <span className="arrow">↓</span>
          <p className="line">
            <TagText element="seg" type="주장" />
            적는다는 것은 고르는 일이기도 하다
          </p>
        </>
      );
    default:
      return (
        <div className="side-by-side">
          <Slip>귀접기</Slip>
          <span className="arrow">→ 주석 파일 →</span>
          <Slip>oXide for Students</Slip>
          <span className="arrow">→ TEI 파일 →</span>
          <div>
            <Slip>편집기</Slip>
            <Slip>인공지능</Slip>
            <Slip>웹페이지</Slip>
          </div>
        </div>
      );
  }
}
