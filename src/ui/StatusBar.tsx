import { useState } from 'react';
import type { Explained } from '../core/validation/explain.ts';
import type { Fix } from '../core/validation/fixes.ts';
import { ErrorCard } from './ErrorCard.tsx';
import type { Checked } from './useValidation.ts';

interface Props {
  readonly checked: Checked;
  readonly source: string;
  /** 스키마 표에 없는 이름의 가짓수. 유효함과는 따로 알린다. */
  readonly strays: number;
  readonly onStrays: () => void;
  readonly fixesFor: (e: Explained) => readonly Fix[];
  readonly onGo: (e: Explained) => void;
  readonly onFix: (fix: Fix) => void;
}

/** 화면 아래쪽: 유효함(Valid) 표시와, 고칠 곳이 있을 때의 풀이. */
export function StatusBar({ checked, source, strays, onStrays, fixesFor, onGo, onFix }: Props) {
  const [open, setOpen] = useState(true);
  const [first, ...rest] = checked.errors;
  return (
    <footer className={`status ${checked.state}`}>
      {first && open && (
        <div className="error-drawer">
          <ErrorCard
            key={first.diagnostic.message + first.where}
            error={first}
            source={source}
            fixes={fixesFor(first)}
            onGo={() => onGo(first)}
            onFix={onFix}
          />
          {rest.length > 0 && (
            <details>
              <summary>
                그다음 고칠 곳 {rest.length}개 (위의 것을 고치면 함께 사라지기도 합니다)
              </summary>
              <ul>
                {rest.slice(0, 50).map((e, i) => (
                  <li key={i}>
                    <button type="button" className="quiet" onClick={() => onGo(e)}>
                      {e.where}: {e.what}
                    </button>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      )}
      <div className="status-line" role="status">
        {checked.state === 'checking' && <span>검사하는 중…</span>}
        {checked.state === 'valid' && (
          <span className="valid-mark">
            <b>유효함(Valid)</b> TEI의 약속을 모두 지킨 문서입니다.
          </span>
        )}
        {checked.state === 'invalid' && (
          <>
            <span>
              <b>고칠 곳 {checked.errors.length}개</b>
            </span>
            <button type="button" className="quiet" onClick={() => setOpen(!open)}>
              {open ? '접기' : '펼치기'}
            </button>
          </>
        )}
        {checked.state === 'failed' && (
          <span>
            검사를 마치지 못했습니다. 저장은 할 수 있습니다. 페이지를 새로 고치면 다시 검사합니다.
          </span>
        )}
        {strays > 0 && (
          <button type="button" className="quiet stray-note" onClick={onStrays}>
            스키마 표에 없는 이름 {strays}가지
          </button>
        )}
      </div>
    </footer>
  );
}
