import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { resolve, type Answer } from '../core/annotations/conflicts.ts';
import { parseBaseText } from '../core/base/baseText.ts';
import {
  colorOf,
  convert,
  mappedSpans,
  startMapping,
  type Choice,
  type Mapping,
} from '../core/mapping/mapping.ts';
import { EMPTY_HEADER, readHeader } from '../core/tei/header.ts';
import { createSkeleton } from '../core/tei/skeleton.ts';
import { parseXml } from '../core/xml/parse.ts';
import { serialize } from '../core/xml/serialize.ts';
import type { XmlDocument } from '../core/xml/tree.ts';
import {
  fileNameFrom,
  readFile,
  saveXml,
  writeHandle,
  type OpenedFile,
} from '../platform/files.ts';
import {
  createInFolder,
  FOLDERS,
  pickFolder,
  readFolderFile,
  scanFolder,
  type FolderFile,
  type ProjectFolder,
} from '../platform/folder.ts';
import {
  loadDrafts,
  loadSettings,
  removeDraft,
  saveDraft,
  saveSettings,
  type Settings,
} from '../platform/storage.ts';
import { PRACTICE, type StructureSample } from '../practice/index.ts';
import { BrokenFile } from './BrokenFile.tsx';
import { CardDialog } from './Cards.tsx';
import { CardLink } from './CardLink.tsx';
import { Dialog } from './Dialog.tsx';
import { Editor } from './Editor.tsx';
import { FolderScreen } from './FolderScreen.tsx';
import { reduce } from './history.ts';
import { ImportFiles, type Slot } from './ImportFiles.tsx';
import {
  emptyImport,
  prepare,
  startDocument,
  withAnnotations,
  type ImportState,
} from './importState.ts';
import { MappingTable } from './MappingTable.tsx';
import { Questions } from './Questions.tsx';
import { SlowView } from './SlowView.tsx';
import { Start } from './Start.tsx';

type Screen =
  | { readonly kind: 'start' }
  | { readonly kind: 'folder' }
  | { readonly kind: 'import' }
  | {
      readonly kind: 'slow';
      readonly annotationId: string | undefined;
      readonly from: 'start' | 'gate' | 'mapping';
    }
  | { readonly kind: 'broken'; readonly file: OpenedFile }
  | { readonly kind: 'editor' };

export function App() {
  const [screen, setScreen] = useState<Screen>({ kind: 'start' });
  const [open, dispatch] = useReducer(reduce, null);
  const [imports, setImports] = useState<ImportState>(emptyImport);
  const [folder, setFolder] = useState<ProjectFolder>();
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [drafts, setDrafts] = useState(loadDrafts);
  const [card, setCard] = useState<number>();
  const [said, setSaid] = useState<{ words: string; card?: number }>();
  const [leaving, setLeaving] = useState<() => void>();
  const prepared = useMemo(() => prepare(imports), [imports]);
  const dirty = open !== null && open.doc !== open.saved;

  const changeSettings = (next: Settings) => {
    setSettings(next);
    saveSettings(next);
  };

  // 화면이 바뀌면 맨 위부터 읽는다.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen, imports.step, imports.answers.length]);

  // 저장하지 않은 작업은 이 브라우저에 남겨 두어, 창이 닫혀도 이어서 할 수 있게 한다.
  useEffect(() => {
    if (!open || !dirty) return;
    const timer = window.setTimeout(
      () =>
        saveDraft({
          id: open.id,
          name: open.name,
          xml: serialize(open.doc).text,
          time: new Date().toISOString(),
        }),
      400,
    );
    return () => window.clearTimeout(timer);
  }, [open, dirty]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  useEffect(() => {
    if (!said) return;
    const timer = window.setTimeout(() => setSaid(undefined), 8000);
    return () => window.clearTimeout(timer);
  }, [said]);

  const show = (
    doc: XmlDocument,
    name: string,
    more: {
      handle?: FileSystemFileHandle;
      saved: boolean;
      converted?: number;
      id?: string;
      structure?: boolean;
    },
  ) => {
    dispatch({
      type: 'open',
      document: {
        id: more.id ?? crypto.randomUUID(),
        doc,
        name,
        handle: more.handle,
        past: [],
        future: [],
        saved: more.saved ? doc : null,
        converted: more.converted,
        structure: more.structure ?? false,
      },
    });
    setScreen({ kind: 'editor' });
  };
  const openText = (file: OpenedFile): boolean => {
    const doc = parseXml(file.text);
    if (doc) {
      show(doc, file.name, { saved: true, ...(file.handle ? { handle: file.handle } : {}) });
      return true;
    }
    setScreen({ kind: 'broken', file });
    return false;
  };
  const fail = () =>
    setSaid({ words: '파일을 읽지 못했습니다. 파일이 옮겨졌거나 열려 있는지 확인해 주세요.' });
  const openFile = (file: File) => void readFile(file).then(openText, fail);
  const opener = useRef(openFile);
  useEffect(() => {
    opener.current = openFile;
  });

  // 파일을 아무 데나 떨어뜨려도 브라우저가 이 페이지를 떠나지 않게 한다.
  const atStart = screen.kind === 'start';
  useEffect(() => {
    const over = (e: DragEvent) => e.preventDefault();
    const drop = (e: DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer?.files[0];
      if (atStart && file) opener.current(file);
    };
    window.addEventListener('dragover', over);
    window.addEventListener('drop', drop);
    return () => {
      window.removeEventListener('dragover', over);
      window.removeEventListener('drop', drop);
    };
  }, [atStart]);

  const startImport = (next: ImportState) => {
    setImports(next);
    setScreen({ kind: 'import' });
  };
  const practice = (kind: 'basic' | 'crossing'): ImportState =>
    withAnnotations(
      { ...emptyImport(), base: PRACTICE.base, source: PRACTICE.source },
      PRACTICE[kind],
    );

  const practiceStructure = (sample: StructureSample) => {
    changeSettings({ ...settings, structure: true });
    const title = `견본 ${sample.name}`;
    const doc = createSkeleton(parseBaseText(sample.text), {
      ...EMPTY_HEADER,
      title,
      author: '수업 개발진',
    });
    show(doc, fileNameFrom(title), { saved: true, structure: true });
  };

  const putFile = (slot: Slot, file: OpenedFile) =>
    setImports((s) =>
      slot === 'annotationFile'
        ? withAnnotations(s, file)
        : { ...s, [slot]: file, answers: [], numbered: undefined, firstLineIsTitle: undefined },
    );

  const finish = (mapping: Mapping, answers: readonly Answer[], state = imports) => {
    const p = prepare(state);
    const start = startDocument(state, p);
    if (!start) return;
    const { spans } = resolve(mappedSpans(mapping, p.anchored), answers);
    const { doc, added, blocked } = convert(start, spans, p.annotations, mapping);
    if (state.into) {
      dispatch({ type: 'edit', doc });
      setScreen({ kind: 'editor' });
      setSaid({
        words:
          blocked.length === 0
            ? `주석 ${added}건을 옮겼습니다.`
            : `주석 ${added}건을 옮겼습니다. 이미 붙인 태그와 엇갈린 ${blocked.length}건은 옮기지 않았으니 화면에서 직접 붙여 주세요: ${blocked.map((b) => `“${b.quote}”`).join(', ')}`,
      });
      return;
    }
    show(doc, fileNameFrom(readHeader(doc).title), { saved: false, converted: added });
  };
  const toQuestions = () => {
    const r = resolve(mappedSpans(imports.mapping, prepared.anchored), []);
    if (r.question) setImports((s) => ({ ...s, step: 'questions', answers: [] }));
    else finish(imports.mapping, []);
  };
  const answer = (a: Answer) => {
    const answers = [...imports.answers, a];
    const r = resolve(mappedSpans(imports.mapping, prepared.anchored), answers);
    if (r.question) setImports((s) => ({ ...s, answers }));
    else finish(imports.mapping, answers);
  };
  const toMapping = () => {
    setImports((s) => ({ ...s, step: 'mapping' }));
    // 대응표를 처음 채울 때 한 번만 거친다. 어느 주석을 따라가 볼지는 학생이 고른다.
    if (!settings.slowViewDone) setScreen({ kind: 'slow', annotationId: undefined, from: 'gate' });
  };
  const slowDone = (annotationId: string, choice: Choice) => {
    changeSettings({ ...settings, slowViewDone: true });
    if (screen.kind === 'slow' && screen.from === 'start') {
      setScreen({ kind: 'start' });
      setSaid({ words: '주석 한 건이 태그가 되기까지를 모두 보았습니다.' });
      return;
    }
    const annotation = prepared.annotations.find((a) => a.id === annotationId);
    setImports((s) => {
      const color = annotation ? colorOf(annotation) : '';
      const row = s.mapping.rows[color];
      // 천천히 보기에서 고른 것이 대응표의 그 색에 그대로 놓인다.
      return row
        ? {
            ...s,
            mapping: { ...s.mapping, rows: { ...s.mapping.rows, [color]: { ...row, choice } } },
          }
        : s;
    });
    setScreen({ kind: 'import' });
  };

  const saved = (
    doc: XmlDocument,
    name: string,
    handle: FileSystemFileHandle | undefined,
    where: string,
  ) => {
    dispatch({ type: 'saved', doc, name, handle });
    if (open) removeDraft(open.id);
    setSaid({ words: where, card: 6 });
  };
  const saveAs = async (xml: string) => {
    if (!open) return;
    const { doc, name } = open;
    if (folder) {
      const handle = await createInFolder(folder, name, xml).catch(() => null);
      if (handle) {
        setFolder(await scanFolder(folder.handle));
        saved(doc, name, handle, `${folder.name}/${FOLDERS.encoding}/${name}에 저장했습니다.`);
        return;
      }
    }
    const result = await saveXml(name, xml);
    if (result.how === 'cancelled') return;
    if (result.how === 'file')
      saved(doc, result.name, result.handle, `${result.name}에 저장했습니다.`);
    else {
      saved(
        doc,
        name,
        undefined,
        `${name}을(를) 내려받았습니다. 다운로드 폴더에서 찾아 프로젝트 폴더의 ${FOLDERS.encoding} 폴더로 옮겨 두세요.`,
      );
    }
  };
  const save = async (xml: string) => {
    if (!open) return;
    if (open.handle) {
      try {
        await writeHandle(open.handle, xml);
        saved(open.doc, open.name, open.handle, `${open.name}에 저장했습니다.`);
        return;
      } catch {
        // 쓰기를 허락받지 못했거나 파일이 옮겨졌다. 저장할 곳을 다시 고른다.
      }
    }
    await saveAs(xml);
  };

  const latest = useRef({ save, open });
  useEffect(() => {
    latest.current = { save, open };
  });
  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const { open: now, save: saveNow } = latest.current;
      if (!now) return;
      const typing =
        e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
      const key = e.key.toLowerCase();
      if (key === 's') {
        e.preventDefault();
        // 고치던 칸의 내용도 함께 저장되도록 먼저 칸을 떠난다.
        if (typing) (e.target as HTMLElement).blur();
        window.setTimeout(() => {
          const { open: after, save: go } = latest.current;
          if (after) void (go ?? saveNow)(serialize(after.doc).text);
        }, 0);
      } else if (key === 'z' && !typing) {
        e.preventDefault();
        dispatch({ type: e.shiftKey ? 'redo' : 'undo' });
      }
    };
    window.addEventListener('keydown', keys);
    return () => window.removeEventListener('keydown', keys);
  }, []);

  const home = useCallback(() => {
    dispatch({ type: 'close' });
    setDrafts(loadDrafts());
    setScreen({ kind: 'start' });
  }, []);
  const goHome = () => (dirty ? setLeaving(() => home) : home());

  const openFolder = async () => {
    try {
      const picked = await pickFolder();
      if (!picked) return;
      setFolder(picked);
      setScreen({ kind: 'folder' });
    } catch {
      setSaid({ words: '폴더를 열지 못했습니다. 파일을 하나씩 열어도 똑같이 할 수 있습니다.' });
    }
  };
  const importFromFolder = async (from: ProjectFolder) => {
    const find = (where: string, test: (n: string) => boolean) =>
      from.files.find((f) => f.folder === where && test(f.name));
    const base =
      find(FOLDERS.base, (n) => n === '기준텍스트.txt') ??
      find(FOLDERS.base, (n) => n.endsWith('.txt'));
    const source =
      find(FOLDERS.base, (n) => n === '출처기록.md') ??
      find(FOLDERS.base, (n) => n.endsWith('.md'));
    const annotations = from.files.filter(
      (f) => f.folder === FOLDERS.annotations && /\.(csv|json|jsonld)$/i.test(f.name),
    );
    let next = emptyImport();
    if (base) next = { ...next, base: await readFolderFile(base) };
    if (source) next = { ...next, source: await readFolderFile(source) };
    // 주석 파일이 여럿이면 학생이 고른다.
    if (annotations.length === 1 && annotations[0])
      next = withAnnotations(next, await readFolderFile(annotations[0]));
    startImport(next);
  };
  const pickFromFolder = (slot: Slot, name: string) => {
    const where = slot === 'annotationFile' ? FOLDERS.annotations : FOLDERS.base;
    const file = folder?.files.find((f) => f.folder === where && f.name === name);
    if (file) void readFolderFile(file).then((f) => putFile(slot, f), fail);
  };

  const question = resolve(mappedSpans(imports.mapping, prepared.anchored), imports.answers);
  const sampleBase = useMemo(() => parseBaseText(PRACTICE.base.text), []);

  return (
    <>
      {screen.kind === 'start' && (
        <Start
          drafts={drafts}
          onNew={() => startImport(emptyImport())}
          onOpen={openFile}
          onFolder={() => void openFolder()}
          onSlowView={() => {
            setImports(practice('basic'));
            setScreen({ kind: 'slow', annotationId: undefined, from: 'start' });
          }}
          onPracticeImport={(kind) => startImport(practice(kind))}
          onPracticeError={() => openText({ ...PRACTICE.broken, encoding: 'utf-8' })}
          onPracticeStructure={practiceStructure}
          onResume={(draft) => {
            const doc = parseXml(draft.xml);
            if (doc) show(doc, draft.name, { saved: false, id: draft.id });
          }}
          onForget={(draft) => {
            removeDraft(draft.id);
            setDrafts(loadDrafts());
          }}
        />
      )}
      {screen.kind === 'folder' && folder && (
        <FolderScreen
          folder={folder}
          onNew={() => void importFromFolder(folder).catch(fail)}
          onOpen={(f: FolderFile) => void readFolderFile(f).then(openText, fail)}
          onHome={() => setScreen({ kind: 'start' })}
        />
      )}
      {screen.kind === 'import' && (
        <div className="wizard">
          <nav className="wizard-steps" aria-label="단계">
            <button
              type="button"
              className="quiet"
              onClick={() => setScreen(imports.into ? { kind: 'editor' } : { kind: 'start' })}
            >
              {imports.into ? '문서로 돌아가기' : '처음으로'}
            </button>
            <ol>
              {(
                [
                  ['files', '불러오기'],
                  ['mapping', '대응표'],
                  ['questions', '겹친 구간'],
                ] as const
              ).map(([key, label]) => (
                <li key={key} aria-current={imports.step === key ? 'step' : undefined}>
                  {label}
                </li>
              ))}
              <li>문서</li>
            </ol>
          </nav>
          {imports.step === 'files' && (
            <ImportFiles
              state={imports}
              prepared={prepared}
              folder={folder}
              onFile={(slot, file) => void readFile(file).then((f) => putFile(slot, f), fail)}
              onFolderFile={pickFromFolder}
              onOption={(change) => setImports((s) => ({ ...s, ...change, answers: [] }))}
              onNext={toMapping}
              onWithoutAnnotations={() =>
                finish(startMapping([]), [], { ...imports, annotationFile: undefined })
              }
              onCard={setCard}
            />
          )}
          {imports.step === 'mapping' && (
            <MappingTable
              anchored={prepared.anchored}
              mapping={imports.mapping}
              onChange={(mapping) => setImports((s) => ({ ...s, mapping, answers: [] }))}
              onSlowView={(a) => setScreen({ kind: 'slow', annotationId: a.id, from: 'mapping' })}
              onBack={() => setImports((s) => ({ ...s, step: 'files' }))}
              onNext={toQuestions}
              onCard={setCard}
            />
          )}
          {imports.step === 'questions' && prepared.base && question.question && (
            <Questions
              question={question.question}
              remaining={question.remaining}
              answered={imports.answers.length}
              base={prepared.base}
              annotations={prepared.annotations}
              mapping={imports.mapping}
              onAnswer={answer}
              onUndo={() => setImports((s) => ({ ...s, answers: s.answers.slice(0, -1) }))}
              onBack={() => setImports((s) => ({ ...s, step: 'mapping', answers: [] }))}
            />
          )}
        </div>
      )}
      {screen.kind === 'slow' && (
        <SlowView
          base={prepared.base ?? sampleBase}
          anchored={prepared.anchored}
          start={screen.annotationId}
          choices={Object.fromEntries(
            Object.entries(imports.mapping.rows).map(([k, r]) => [k, r.choice]),
          )}
          doneLabel={screen.from === 'start' ? '마치기' : '대응표로 가기'}
          onDone={slowDone}
          onCard={setCard}
          closeLabel={screen.from === 'gate' ? '파일 불러오기로 돌아가기' : '그만 보기'}
          onClose={() => {
            if (screen.from === 'gate') setImports((s) => ({ ...s, step: 'files' }));
            setScreen(screen.from === 'start' ? { kind: 'start' } : { kind: 'import' });
          }}
        />
      )}
      {screen.kind === 'broken' && (
        <BrokenFile
          name={screen.file.name}
          text={screen.file.text}
          onFixed={(text) => {
            const doc = parseXml(text);
            if (doc)
              show(doc, screen.file.name, {
                saved: false,
                ...(screen.file.handle ? { handle: screen.file.handle } : {}),
              });
            return doc !== null;
          }}
          onHome={home}
        />
      )}
      {screen.kind === 'editor' && open && (
        <Editor
          key={open.id}
          doc={open.doc}
          name={open.name}
          dirty={dirty}
          canUndo={open.past.length > 0}
          canRedo={open.future.length > 0}
          converted={open.converted}
          startWithStructure={open.structure ?? false}
          settings={settings}
          onSettings={changeSettings}
          onEdit={(doc) => dispatch({ type: 'edit', doc })}
          onUndo={() => dispatch({ type: 'undo' })}
          onRedo={() => dispatch({ type: 'redo' })}
          onSave={(xml) => void save(xml)}
          onSaveAs={(xml) => void saveAs(xml)}
          onImport={() => startImport(emptyImport(open.doc))}
          onHome={goHome}
          onCard={setCard}
          onSay={(words) => setSaid({ words })}
        />
      )}

      {said && (
        <div className="toast" role="status" data-keep-pick="">
          <span>{said.words}</span>
          {said.card && <CardLink number={said.card} onOpen={setCard} />}
          <button type="button" className="quiet" onClick={() => setSaid(undefined)}>
            닫기
          </button>
        </div>
      )}
      {card !== undefined && (
        <CardDialog number={card} onChange={setCard} onClose={() => setCard(undefined)} />
      )}
      {leaving && (
        <Dialog title="저장하지 않은 변경이 있습니다" onClose={() => setLeaving(undefined)}>
          <p>지금 나가도 작업은 이 브라우저에 남아 있어 처음 화면에서 이어서 할 수 있습니다.</p>
          <div className="step-actions">
            <button
              type="button"
              className="primary"
              onClick={() => {
                // 마지막 변경까지 남긴 뒤에 나간다.
                if (open) {
                  saveDraft({
                    id: open.id,
                    name: open.name,
                    xml: serialize(open.doc).text,
                    time: new Date().toISOString(),
                  });
                }
                leaving();
                setLeaving(undefined);
              }}
            >
              처음으로 가기
            </button>
            <button type="button" onClick={() => setLeaving(undefined)}>
              계속 고치기
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}
