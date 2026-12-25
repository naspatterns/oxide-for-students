/** 옆 칸 "규칙서": 다른 편집기로 쓴 규칙서를 곁에 두고 읽는다. 여기에서 고치지는 않는다. */
import { readMarkdown } from '../core/rulebook/rulebook.ts';
import { FileButton } from './FileButton.tsx';

export interface RulebookFile {
  readonly name: string;
  readonly text: string;
}
export interface RulebookActions {
  readonly onOpen: (file: File) => void;
  readonly onTemplate: () => void;
}

export function RulebookText({ text }: { text: string }) {
  return (
    <div className="rulebook">
      {readMarkdown(text).map((b, i) => {
        if (b.kind === 'heading')
          return b.level <= 2 ? <h3 key={i}>{b.text}</h3> : <h4 key={i}>{b.text}</h4>;
        if (b.kind === 'text') return <p key={i}>{b.text}</p>;
        if (b.kind === 'list') {
          return (
            <ul key={i}>
              {b.items.map((x, k) => (
                <li key={k}>{x}</li>
              ))}
            </ul>
          );
        }
        const [head, ...rows] = b.rows;
        return (
          <table key={i}>
            <thead>
              <tr>
                {head?.map((c, k) => (
                  <th key={k}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, k) => (
                <tr key={k}>
                  {r.map((c, n) => (
                    <td key={n}>{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        );
      })}
    </div>
  );
}

export const RulebookButtons = ({
  file,
  onOpen,
  onTemplate,
}: RulebookActions & { file: RulebookFile | undefined }) => (
  <div className="step-actions">
    <FileButton accept=".md,.txt" label="규칙서 파일" onFile={onOpen}>
      {file ? '다른 규칙서 열기' : '규칙서 열기'}
    </FileButton>
    <button type="button" onClick={onTemplate}>
      규칙서의 양식 만들기
    </button>
  </div>
);

export function RulebookPanel({
  file,
  ...actions
}: RulebookActions & { file: RulebookFile | undefined }) {
  return (
    <section className="panel-body" aria-label="규칙서">
      {file ? (
        <>
          <p className="hint">{file.name} (메모장 같은 편집기에서 고칩니다)</p>
          <RulebookText text={file.text} />
        </>
      ) : (
        <p className="hint">
          열어 둔 규칙서가 없습니다. 규칙서는 메모장이나 다른 편집기로 쓰는 글 파일입니다. 열어 두면
          본문 곁에서 읽을 수 있고, 검토 꾸러미에 함께 들어갑니다.
        </p>
      )}
      <RulebookButtons file={file} {...actions} />
    </section>
  );
}
