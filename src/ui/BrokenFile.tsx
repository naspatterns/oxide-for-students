/** 문법이 어긋나 읽을 수 없는 파일. 막다른 화면이 아니라, 고쳐서 다시 읽는 곳이다. */
import { useEffect, useState } from 'react';
import { explain, type Explained } from '../core/validation/explain.ts';
import { validateTei } from '../core/validation/validate.ts';
import { offsetOf } from '../core/xml/serialize.ts';
import { CodeView } from './CodeView.tsx';
import { ErrorCard } from './ErrorCard.tsx';

interface Props {
  readonly name: string;
  readonly text: string;
  readonly onFixed: (text: string) => boolean;
  readonly onHome: () => void;
}

export function BrokenFile({ name, text, onFixed, onHome }: Props) {
  const [error, setError] = useState<Explained>();
  useEffect(() => {
    let current = true;
    void validateTei(text).then((v) => {
      const first = v.errors[0];
      if (current && first) setError(explain(first, text));
    });
    return () => {
      current = false;
    };
  }, [text]);
  const line = error && Number(/^(\d+)/.exec(error.where)?.[1] ?? 1);
  const from = line ? offsetOf(text, line, 1) : undefined;
  return (
    <main className="broken">
      <h1>{name}: 문법을 한 군데 맞추면 열 수 있습니다</h1>
      <p className="lead">
        태그의 짝이 맞지 않아 아직 본문으로 펼치지 못했습니다. 파일은 그대로 있습니다. 아래에서 고친
        다음 “고친 코드를 문서에 넣기”를 누르세요.
      </p>
      {error && <ErrorCard error={error} source={text} fixes={[]} />}
      <CodeView
        text={text}
        name={name}
        focus={
          from === undefined
            ? undefined
            : { from, to: Math.max(from + 1, text.indexOf('\n', from)) }
        }
        errorLines={line ? [line] : []}
        editable
        onEdited={onFixed}
      />
      <footer className="step-actions">
        <button type="button" className="quiet" onClick={onHome}>
          처음으로
        </button>
      </footer>
    </main>
  );
}
