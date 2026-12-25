import { FOLDERS, type FolderFile, type ProjectFolder } from '../platform/folder.ts';

interface Props {
  readonly folder: ProjectFolder;
  readonly onNew: () => void;
  readonly onOpen: (file: FolderFile) => void;
  readonly onHome: () => void;
}

export function FolderScreen({ folder, onNew, onOpen, onHome }: Props) {
  const encoded = folder.files.filter(
    (f) => f.folder === FOLDERS.encoding && /\.(xml|tei)$/i.test(f.name),
  );
  const base = folder.files.filter((f) => f.folder === FOLDERS.base);
  return (
    <main className="folder">
      <h1>{folder.name}</h1>
      <section>
        <h2>이어서 하기</h2>
        {encoded.length === 0 ? (
          <p className="hint">{FOLDERS.encoding} 폴더에 아직 TEI 파일이 없습니다.</p>
        ) : (
          <ul>
            {encoded.map((f) => (
              <li key={f.name}>
                <button type="button" onClick={() => onOpen(f)}>
                  {f.name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2>새로 만들기</h2>
        <p className="hint">
          {base.length > 0
            ? `${FOLDERS.base} 폴더에서 ${base.map((f) => f.name).join(', ')}을(를) 찾았습니다.`
            : `${FOLDERS.base} 폴더에서 파일을 찾지 못했습니다. 다음 화면에서 직접 고를 수 있습니다.`}
        </p>
        <button type="button" className="primary" onClick={onNew}>
          이 폴더의 파일로 새 문서 만들기
        </button>
      </section>
      <button type="button" className="quiet" onClick={onHome}>
        처음으로
      </button>
    </main>
  );
}
