/** 코드 보기: oXide의 임베드 빌드(public/oxide)를 읽기 전용으로 끼워 쓴다. */
import { useEffect, useRef, useState } from 'react';
import { OxideEmbed, oxideEmbedUrl } from '../../vendor/oxide/validator/embed-host.js';

interface Props {
  readonly text: string;
  readonly name: string;
  /** 보여 줄 자리(여는 태그부터 닫는 태그까지). */
  readonly focus: { readonly from: number; readonly to: number } | undefined;
  readonly errorLines: readonly number[];
  readonly editable: boolean;
  readonly onClick?: (offset: number) => void;
  /** 고친 글을 받는다. 읽을 수 없으면 false. */
  readonly onEdited?: (text: string) => boolean;
}

export function CodeView({ text, name, focus, errorLines, editable, onClick, onEdited }: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [editor, setEditor] = useState<OxideEmbed>();
  const [failed, setFailed] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [refused, setRefused] = useState(false);
  const click = useRef(onClick);
  const [src] = useState(() =>
    oxideEmbedUrl('./oxide/index.html', { lang: 'ko', mode: 'view', chrome: 'viewer' }),
  );

  useEffect(() => {
    click.current = onClick;
  }, [onClick]);

  useEffect(() => {
    if (!frame.current) return;
    let closed = false;
    let mine: OxideEmbed | undefined;
    OxideEmbed.connect(frame.current).then(
      (e) => {
        if (closed) return e.dispose();
        mine = e;
        e.on('click', ({ offset }) => click.current?.(offset));
        e.on('dirty', (d) => setDirty(d.dirty));
        void e.setTheme({
          mode: 'light',
          tokens: {
            background: '#ffffff',
            surface: '#f6f5f0',
            text: '#22302b',
            textSecondary: '#5a6862',
            border: '#dcdfd8',
            primary: '#0f6b56',
            infoBackground: '#d9f1e9',
            info: '#1f9d80',
            warningBackground: '#ffefcf',
            warning: '#b36b00',
          },
        });
        setEditor(e);
      },
      () => {
        if (!closed) setFailed(true);
      },
    );
    return () => {
      closed = true;
      mine?.dispose();
    };
  }, []);

  useEffect(() => {
    if (!editor) return;
    void editor
      .load({ text, name, schema: { builtin: 'tei_all' }, readOnly: !editable })
      .then(() => setRefused(false));
  }, [editor, text, name, editable]);

  const from = focus?.from;
  const to = focus?.to;
  const lines = errorLines.join(',');
  useEffect(() => {
    if (!editor) return;
    const warning = lines
      ? [{ style: 'warning' as const, lines: lines.split(',').map(Number) }]
      : [];
    const info =
      from !== undefined && to !== undefined
        ? [{ style: 'info' as const, ranges: [{ from, to }] }]
        : [];
    void editor.setHighlights([...warning, ...info]);
    if (from !== undefined && to !== undefined)
      void editor.reveal({ range: { from, to }, focus: false });
  }, [editor, text, from, to, lines, editable]);

  const take = async () => {
    if (!editor || !onEdited) return;
    const edited = await editor.getDocument();
    setRefused(!onEdited(edited.text));
  };

  return (
    <div className="code-view">
      {failed && (
        <p className="ask">코드 보기를 열지 못했습니다. 페이지를 새로 고친 뒤 다시 열어 주세요.</p>
      )}
      {editable && (
        <div className="code-bar">
          <span>코드를 직접 고칠 수 있습니다.</span>
          <button type="button" className="primary" disabled={!dirty} onClick={() => void take()}>
            고친 코드를 문서에 넣기
          </button>
        </div>
      )}
      {refused && (
        <p className="ask">
          아직 문법이 맞지 않아 넣지 못했습니다. 고친 글은 그대로 있습니다. 표시된 줄에서 여는
          태그와 닫는 태그의 짝을 살펴보세요.
        </p>
      )}
      <iframe ref={frame} src={src} title="코드 보기" />
    </div>
  );
}
