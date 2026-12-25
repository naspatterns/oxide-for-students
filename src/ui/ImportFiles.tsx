/** 가져오기 1단계: 기준 텍스트, 출처 기록, 주석 파일. */
import type { ReactNode } from 'react';
import { HEADER_LABELS, type HeaderKey } from '../core/tei/header.ts';
import type { ProjectFolder } from '../platform/folder.ts';
import { FOLDERS } from '../platform/folder.ts';
import { CardLink } from './CardLink.tsx';
import { FileButton } from './FileButton.tsx';
import type { ImportState, Loaded, Prepared } from './importState.ts';

export type Slot = 'base' | 'source' | 'annotationFile';
interface Props {
  readonly state: ImportState;
  readonly prepared: Prepared;
  readonly folder: ProjectFolder | undefined;
  readonly onFile: (slot: Slot, file: File) => void;
  readonly onFolderFile: (slot: Slot, name: string) => void;
  readonly onOption: (change: Partial<Pick<ImportState, 'numbered' | 'firstLineIsTitle'>>) => void;
  readonly onNext: () => void;
  readonly onWithoutAnnotations: () => void;
  readonly onCard: (n: number) => void;
}

export function ImportFiles(props: Props) {
  const { state, prepared } = props;
  const { base, record, annotations, anchored } = prepared;
  const missing = anchored.filter((a) => a.status === 'missing');
  const moved = anchored.filter((a) => a.status === 'moved');
  const shifts = new Set(moved.map((m) => m.shift));
  const unitCount = base?.units.filter((u) => u.role === 'unit').length ?? 0;
  const filled = Object.entries(record?.fields ?? {}).filter(([, v]) => v);
  return (
    <main className="import">
      <h1>
        {state.into ? '주석 더 가져오기' : '파일 불러오기'}{' '}
        <CardLink number={3} onOpen={props.onCard} />
      </h1>
      {!state.into && (
        <>
          <FileSlot
            {...props}
            slot="base"
            title="기준 텍스트"
            where="01_기준텍스트/기준텍스트.txt"
            accept=".txt,.md,text/plain"
            file={state.base}
          >
            {base && (
              <>
                {state.base?.encoding === 'euc-kr' && (
                  <p className="hint">
                    옛 한글 인코딩으로 저장된 파일이라 바꾸어 읽었습니다. 글자가 깨져 보이면 UTF-8로
                    다시 저장해 주세요.
                  </p>
                )}
                <p>
                  단위 {unitCount}개를 찾았습니다.
                  {unitCount === 0 && ' 파일이 비어 있는 것 같습니다.'}
                </p>
                <ol className="unit-preview">
                  {base.units.slice(0, 5).map((u, i) => (
                    <li key={i}>
                      <b>{u.role === 'title' ? '제목' : u.n}</b> {u.text.slice(0, 40)}
                      {u.text.length > 40 && '…'}
                    </li>
                  ))}
                </ol>
                <label className="check">
                  <input
                    type="checkbox"
                    checked={base.numbered}
                    onChange={(e) => props.onOption({ numbered: e.target.checked })}
                  />
                  줄 앞의 번호를 단위의 번호로 쓰기
                </label>
                <label className="check">
                  <input
                    type="checkbox"
                    checked={base.units[0]?.role === 'title'}
                    onChange={(e) => props.onOption({ firstLineIsTitle: e.target.checked })}
                  />
                  첫 줄은 글의 제목
                </label>
              </>
            )}
          </FileSlot>
          <FileSlot
            {...props}
            slot="source"
            title="출처 기록"
            where="01_기준텍스트/출처기록.md"
            accept=".md,.txt,text/markdown,text/plain"
            file={state.source}
          >
            {record && (
              <>
                <dl className="record">
                  {filled.map(([key, value]) => (
                    <div key={key}>
                      <dt>{HEADER_LABELS[key as HeaderKey]}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
                <p className="hint">
                  {filled.length === 0
                    ? '알아볼 수 있는 항목을 찾지 못했습니다. 문서를 만든 뒤 헤더 보기에서 직접 적을 수 있습니다.'
                    : '잘못 읽은 것은 문서를 만든 뒤 헤더 보기에서 고칠 수 있습니다.'}
                </p>
              </>
            )}
          </FileSlot>
        </>
      )}
      <FileSlot
        {...props}
        slot="annotationFile"
        title="형광펜 주석"
        where="02_주석 폴더의 CSV 또는 JSON 파일"
        accept=".csv,.json,.jsonld,.txt,text/csv,application/json"
        file={state.annotationFile}
      >
        {prepared.annotationError && <p className="ask">{prepared.annotationError}</p>}
        {annotations.length > 0 && <p>주석 {annotations.length}건을 읽었습니다.</p>}
        {base && moved.length > 0 && (
          <p className="hint">
            {moved.length}건은 적힌 위치가 본문과 달라, 칠한 글로 다시 찾아 제자리에 놓았습니다
            {shifts.size === 1 && ` (모두 ${Math.abs([...shifts][0] ?? 0)}글자씩 밀려 있었습니다)`}.
          </p>
        )}
        {base && missing.length > 0 && (
          <div className="ask">
            <p>
              {missing.length}건은 이 기준 텍스트에서 칠한 글을 찾지 못했습니다. 나머지는 그대로
              옮길 수 있고, 아래의 구절은 나중에 화면에서 직접 표시할 수 있습니다. 귀접기에 올렸던
              본문과 기준 텍스트가 같은 파일인지도 살펴보세요.
            </p>
            <ul>
              {missing.map((m) => (
                <li key={m.annotation.id}>
                  “{m.annotation.quote}”{m.annotation.memo && ` — ${m.annotation.memo}`}
                </li>
              ))}
            </ul>
          </div>
        )}
      </FileSlot>
      <footer className="step-actions">
        <button
          type="button"
          className="primary"
          disabled={!base || anchored.every((a) => a.status === 'missing')}
          onClick={props.onNext}
        >
          대응표 채우기
        </button>
        {!state.into && (
          <button
            type="button"
            disabled={!base || unitCount === 0}
            onClick={props.onWithoutAnnotations}
          >
            주석 없이 문서 만들기
          </button>
        )}
        {!base && <span className="hint">기준 텍스트부터 고르면 다음으로 갈 수 있습니다.</span>}
      </footer>
    </main>
  );
}

function FileSlot(
  props: Props & {
    slot: Slot;
    title: string;
    where: string;
    accept: string;
    file: Loaded | undefined;
    children: ReactNode;
  },
) {
  const { slot, file, folder } = props;
  const inside =
    folder?.files.filter(
      (f) => f.folder === (slot === 'annotationFile' ? FOLDERS.annotations : FOLDERS.base),
    ) ?? [];
  return (
    <section
      className={file ? 'file-slot filled' : 'file-slot'}
      aria-label={props.title}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const dropped = e.dataTransfer.files[0];
        if (dropped) props.onFile(slot, dropped);
      }}
    >
      <header>
        <h2>{props.title}</h2>
        {file ? <b>{file.name}</b> : <span className="hint">{props.where}</span>}
        {inside.length > 0 && (
          <select
            aria-label={`폴더에서 ${props.title} 고르기`}
            value={inside.some((f) => f.name === file?.name) ? file?.name : ''}
            onChange={(e) => props.onFolderFile(slot, e.target.value)}
          >
            <option value="" disabled>
              폴더에서 고르기
            </option>
            {inside.map((f) => (
              <option key={f.name}>{f.name}</option>
            ))}
          </select>
        )}
        <FileButton
          accept={props.accept}
          label={`${props.title} 파일`}
          onFile={(f) => props.onFile(slot, f)}
        >
          {file ? '다른 파일' : '파일 고르기'}
        </FileButton>
      </header>
      {props.children}
    </section>
  );
}
