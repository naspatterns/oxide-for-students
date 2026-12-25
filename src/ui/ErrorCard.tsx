/** 오류 한 건: 원문 메시지, 한국어 세 줄, 고치는 길. */
import { useState } from 'react';
import { questionForAi, type Explained } from '../core/validation/explain.ts';
import type { Fix } from '../core/validation/fixes.ts';
import { copyText } from '../platform/files.ts';

interface Props {
  readonly error: Explained;
  readonly source: string;
  readonly fixes: readonly Fix[];
  readonly onGo?: () => void;
  readonly onFix?: (fix: Fix) => void;
}

export function ErrorCard({ error, source, fixes, onGo, onFix }: Props) {
  const [copied, setCopied] = useState('');
  const [open, setOpen] = useState(false);
  return (
    <article className="error-card" aria-label="고칠 곳">
      <p className="original" lang="en">
        {error.diagnostic.message}
      </p>
      <dl>
        <div>
          <dt>어디에서</dt>
          <dd>{error.where}</dd>
        </div>
        <div>
          <dt>무엇이</dt>
          <dd>{error.what}</dd>
        </div>
        <div>
          <dt>무엇을 기대하는가</dt>
          <dd>{error.expected}</dd>
        </div>
      </dl>
      <div className="error-actions">
        {onGo && (
          <button type="button" onClick={onGo}>
            그 자리로 가기
          </button>
        )}
        <button
          type="button"
          onClick={() =>
            void copyText(questionForAi(error, source)).then((ok) =>
              setCopied(ok ? '복사했습니다. 채팅 AI에 붙여 넣으세요.' : '복사하지 못했습니다.'),
            )
          }
        >
          AI에게 물을 글 복사
        </button>
        {fixes.length > 0 && !open && (
          <button type="button" className="primary" onClick={() => setOpen(true)}>
            고치기
          </button>
        )}
        <span role="status">{copied}</span>
      </div>
      {open && (
        <div className="fixes" aria-label="고치는 길">
          <p>어떻게 고칠까요? 마음에 들지 않으면 되돌릴 수 있습니다.</p>
          {fixes.map((f) => (
            <button type="button" key={f.id} onClick={() => onFix?.(f)}>
              <b>{f.label}</b>
              <span>{f.description}</span>
            </button>
          ))}
        </div>
      )}
      {fixes.length === 0 && onFix && (
        <p className="hint">
          이 오류는 메뉴로 고치는 길이 아직 없습니다. 되돌리기로 앞 상태로 가거나, 더 보기에서 “코드
          직접 고치기”를 켜서 고칠 수 있습니다.
        </p>
      )}
    </article>
  );
}
