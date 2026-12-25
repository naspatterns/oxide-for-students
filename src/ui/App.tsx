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
import { fromAnnotations } from '../core/review/annotations.ts';
import {
  linesOf,
  looksLikeBundle,
  makeRequest,
  readBundle,
  targetUnit,
  withIds,
  writeBundle,
  type Bundle,
} from '../core/review/bundle.ts';
import { fingerprint, type Round } from '../core/proposals/proposal.ts';
import type { Proposer } from '../core/proposals/provenance.ts';
import { mergeRounds, readRecord, RECORD_NAMES, recordCsv } from '../core/proposals/record.ts';
import { makeOpenRequest, roundFromResponse } from '../core/review/open.ts';
import type { Section } from '../core/sections/sections.ts';
import { latestRulebook, rulebookTemplate } from '../core/rulebook/rulebook.ts';
import { fromUsedTags, readTable, tableToCsv } from '../core/schema-table/csv.ts';
import { unitList } from '../core/schema-table/marks.ts';
import { usableRows } from '../core/schema-table/table.ts';
import { STARTER_ELEMENTS } from '../core/tei/elements.ts';
import { usedTags } from '../core/tei/tagging.ts';
import { plainText } from '../core/tei/units.ts';
import { EMPTY_HEADER, readHeader } from '../core/tei/header.ts';
import { createSkeleton } from '../core/tei/skeleton.ts';
import { parseXml } from '../core/xml/parse.ts';
import { serialize } from '../core/xml/serialize.ts';
import { findElement, type XmlDocument } from '../core/xml/tree.ts';
import {
  download,
  fileNameFrom,
  nameFrom,
  readFile,
  saveFile,
  writeHandle,
  type OpenedFile,
} from '../platform/files.ts';
import {
  createInFolder,
  readData,
  writeData,
  FOLDERS,
  pickFolder,
  readFolderFile,
  scanFolder,
  type FolderFile,
  type ProjectFolder,
} from '../platform/folder.ts';
import {
  addSent,
  loadRounds,
  saveRounds,
  loadDrafts,
  loadNickname,
  loadReviewing,
  loadSent,
  loadSettings,
  removeDraft,
  saveDraft,
  saveNickname,
  saveSettings,
  type Settings,
} from '../platform/storage.ts';
import {
  PRACTICE,
  PROPOSAL_PRACTICE,
  SCHEMA_PRACTICE,
  type StructureSample,
} from '../practice/index.ts';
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
import { CompareScreen, type CompareData } from './CompareScreen.tsx';
import { ReviewDialog, type Packed } from './ReviewDialog.tsx';
import { OpinionScreen } from './OpinionScreen.tsx';
import { ReviewScreen } from './ReviewScreen.tsx';
import { RulebookButtons, type RulebookFile } from './Rulebook.tsx';
import { SchemaPage } from './SchemaPage.tsx';
import {
  changeTable,
  isUnsaved,
  loadSchemaState,
  storeSchemaState,
  TABLE_NAME,
  undoTable,
  type SchemaState,
} from './schemaState.ts';
import { StrayList } from './StrayList.tsx';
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
  | { readonly kind: 'schema' }
  | { readonly kind: 'review'; readonly bundle: Bundle; readonly draft: string | undefined }
  | { readonly kind: 'opinion'; readonly bundle: Bundle; readonly draft: string | undefined }
  | { readonly kind: 'compare'; readonly data: CompareData }
  | { readonly kind: 'editor' };

const TAG_NAMES = STARTER_ELEMENTS.map((e) => e.name).filter((n) => n !== 'note');
const reviewName = (request: string): string => {
  const r = readBundle(request);
  return r.ok
    ? [r.bundle.from, r.bundle.document.section ?? targetUnit(r.bundle)?.label]
        .filter(Boolean)
        .join(', ')
    : '';
};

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
  const [schema, setSchema] = useState<SchemaState>(loadSchemaState);
  const [reviewDialog, setReviewDialog] = useState(false);
  const [nickname, setNickname] = useState(loadNickname);
  /** 견줄 문서를 아직 열지 않은 채 받은 짝의 결과. */
  const [pending, setPending] = useState<Bundle>();
  const [freshRound, setFreshRound] = useState<string>();
  const prepared = useMemo(() => prepare(imports), [imports]);
  const dirty = open !== null && open.doc !== open.saved;

  const changeSettings = (next: Settings) => {
    setSettings(next);
    saveSettings(next);
  };

  useEffect(() => {
    storeSchemaState(schema);
  }, [schema]);
  const readRulebook = useCallback(
    async (handle: FileSystemFileHandle): Promise<RulebookFile | undefined> => {
      try {
        const { name, text } = await readFile(await handle.getFile());
        setSchema((s) =>
          s.rulebook?.text === text && s.rulebook.name === name
            ? s
            : { ...s, rulebook: { name, text, handle } },
        );
        return { name, text };
      } catch {
        // 파일이 옮겨졌다. 마지막으로 읽은 글을 그대로 쓴다.
        return undefined;
      }
    },
    [],
  );
  // 규칙서는 다른 편집기로 고치므로, 이 창으로 돌아올 때마다 다시 읽는다.
  const bookHandle = schema.rulebook?.handle;
  useEffect(() => {
    if (!bookHandle) return;
    const refresh = () => void readRulebook(bookHandle);
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, [bookHandle, readRulebook]);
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
        rounds: loadRounds<Round>(fingerprint(doc)),
        past: [],
        future: [],
        saved: more.saved ? doc : null,
        converted: more.converted,
        structure: more.structure ?? false,
      },
    });
    setScreen({ kind: 'editor' });
  };
  // 제안과 결정은 문서에 넣지 않고 이 브라우저에 남긴다.
  const rounds = open?.rounds;
  const place = open?.doc;
  const openId = open?.id;
  const kept = useRef<{ id: string; rounds: readonly Round[] }>(undefined);
  useEffect(() => {
    if (!rounds || !place || !openId) return;
    const before = kept.current;
    if (before?.id === openId && before.rounds === rounds) return;
    kept.current = { id: openId, rounds };
    // 방금 연 문서에 제안이 없으면 적을 것도 없다.
    if (before?.id !== openId && rounds.length === 0) return;
    if (saveRounds(fingerprint(place), rounds)) return;
    window.setTimeout(() => {
      setSaid({
        words:
          '이 브라우저의 보관함이 가득 차 제안의 결정을 남기지 못했습니다. “판정 기록 저장”으로 파일에 남겨 주세요.',
      });
    }, 0);
  }, [rounds, place, openId]);

  const changeNickname = (name: string) => {
    setNickname(name);
    saveNickname(name);
  };
  const turnSchemaOn = () => {
    if (!settings.schema) changeSettings({ ...settings, schema: true });
  };
  const openTable = (file: OpenedFile) => {
    const r = readTable(file.text);
    if (!r.ok) {
      setSaid({ words: r.message });
      return;
    }
    turnSchemaOn();
    setSchema((s) => ({
      ...changeTable(s, r.table),
      ...(r.from === 'schema'
        ? { name: file.name, handle: file.handle, saved: true }
        : { name: TABLE_NAME, handle: undefined }),
    }));
    setScreen({ kind: 'schema' });
    setSaid({
      words:
        r.from === 'schema'
          ? `${file.name}에서 범주 ${r.table.rows.length}개를 읽었습니다.`
          : `대응표에서 범주 ${r.table.rows.length}개를 옮겨 왔습니다. 나의 물음에 필요하지 않은 것은 빼세요.`,
    });
  };
  const keepRulebook = (file: OpenedFile) => {
    turnSchemaOn();
    setSchema((s) => ({
      ...s,
      rulebook: { name: file.name, text: file.text, handle: file.handle },
    }));
  };
  const openRulebook = (file: OpenedFile) => {
    keepRulebook(file);
    setSaid({ words: `${file.name}을(를) 열어 두었습니다.` });
  };

  const compare = (response: Bundle, doc: XmlDocument | undefined): boolean => {
    const target = targetUnit(response);
    if (!target) return false;
    const sent = loadSent().find((s) => s.id === response.id);
    const original = sent ? readBundle(sent.request) : undefined;
    // 지금 열린 문서에 같은 대목이 있으면 지금의 표시로, 아니면 보낼 때의 표시로 견준다.
    const full = doc && withIds(doc);
    const same = full && unitList(full).find((u) => u.id === target.id);
    const remade =
      same &&
      makeRequest(full, {
        key: same.key,
        schemaTable: tableToCsv(schema.table),
        guide: undefined,
        from: '',
        id: response.id,
        now: response.created,
      });
    const lines = (b: Bundle) => JSON.stringify(targetUnit(b)?.lines);
    const now = remade && lines(remade.bundle) === lines(response) ? remade : undefined;
    const request = now?.bundle ?? (original?.ok ? original.bundle : undefined);
    if (!request) return false;
    const read = (list: readonly unknown[]) => fromAnnotations(list, linesOf(request.units));
    const theirs = read(response.annotations ?? []);
    const asked = readTable(request.schemaTable ?? '');
    const sentTable = original?.ok ? readTable(original.bundle.schemaTable ?? '') : undefined;
    setPending(undefined);
    setSaid(undefined);
    setReviewDialog(false);
    setScreen({
      kind: 'compare',
      data: {
        request,
        mine: read(now?.mine ?? sent?.mine ?? []).marks,
        theirs: theirs.marks,
        skipped: theirs.skipped,
        partner: response.from,
        table: sentTable?.ok ? sentTable.table : asked.ok ? asked.table : schema.table,
      },
    });
    return true;
  };
  /** 짝의 의견을 제안 카드로. */
  const importOpinions = (response: Bundle, to: { doc: XmlDocument; rounds: readonly Round[] }) => {
    const round = roundFromResponse(response, to.doc, schema.table);
    if (!round) return false;
    setPending(undefined);
    if (!to.rounds.some((r) => r.id === round.id))
      dispatch({ type: 'edit', doc: to.doc, rounds: [...to.rounds, round] });
    setFreshRound(round.id);
    setScreen({ kind: 'editor' });
    const { review } = round;
    setSaid({
      words: `${review ? `규칙서와 일치한 표시가 ${review.total}건 가운데 ${review.agreed}건입니다. ` : ''}의견 ${round.proposals.length}건을 카드로 가져왔습니다.`,
    });
    return true;
  };
  const openBundle = (text: string) => {
    const r = readBundle(text);
    if (!r.ok) {
      setSaid({ words: r.message });
      return;
    }
    if (!settings.review) changeSettings({ ...settings, review: true });
    setReviewDialog(false);
    if (r.bundle.kind === 'request') {
      const draft = loadReviewing();
      setScreen({
        kind: r.bundle.mode === 'open' ? 'opinion' : 'review',
        bundle: r.bundle,
        draft: draft?.id === r.bundle.id ? draft.xml : undefined,
      });
    } else if (
      r.bundle.mode === 'open'
        ? !(open && importOpinions(r.bundle, open))
        : !compare(r.bundle, open?.doc)
    ) {
      setPending(r.bundle);
      setSaid({
        words: `짝의 결과를 받았습니다. 검토를 부탁한 문서(${r.bundle.document.title})를 열면 ${r.bundle.mode === 'open' ? '의견이 카드로 나타납니다' : '견주기가 시작됩니다'}.`,
      });
    }
  };
  /** 프로젝트 폴더를 열어 두었으면 04_규칙서에서 가장 뒤의 판을 찾는다. */
  const findRulebook = async (): Promise<FolderFile | undefined> => {
    if (!folder) return undefined;
    const now = await scanFolder(folder.handle).catch(() => folder);
    const rules = now.files.filter((f) => f.folder === FOLDERS.rules);
    const latest = latestRulebook(rules.map((f) => f.name));
    return rules.find((f) => f.name === latest);
  };
  const guideFor = async (chosen?: Promise<OpenedFile>): Promise<RulebookFile | undefined> => {
    const opened = await chosen;
    if (opened) keepRulebook(opened);
    const fresh =
      !opened && schema.rulebook?.handle ? await readRulebook(schema.rulebook.handle) : undefined;
    const book = opened ?? fresh ?? schema.rulebook;
    return book && { name: book.name, text: book.text };
  };
  const makeOpenBundle = async (
    section: Section,
    chosen?: Promise<OpenedFile>,
  ): Promise<Packed | undefined> => {
    if (!open) return undefined;
    const made = makeOpenRequest(open.doc, {
      section,
      schemaTable: tableToCsv(schema.table),
      guide: await guideFor(chosen),
      from: nickname.trim(),
      id: crypto.randomUUID(),
      now: new Date().toISOString(),
    });
    if (!made) return undefined;
    const name = ['검토꾸러미', made.document.title, section.name, nickname]
      .map(nameFrom)
      .filter(Boolean)
      .join('_');
    download(`${name}.json`, writeBundle(made), 'application/json');
    setSaid(undefined);
    return {
      file: `${name}.json`,
      unit: section.name,
      categories: usableRows(schema.table).length,
      rulebook: made.guide?.name,
      marks: made.annotations?.length ?? 0,
    };
  };
  const makeBundle = async (
    key: number,
    chosen?: Promise<OpenedFile>,
  ): Promise<Packed | undefined> => {
    if (!open) return undefined;
    const book = await guideFor(chosen);
    const made = makeRequest(open.doc, {
      key,
      schemaTable: tableToCsv(schema.table),
      guide: book,
      from: nickname.trim(),
      id: crypto.randomUUID(),
      now: new Date().toISOString(),
    });
    if (!made) return undefined;
    const text = writeBundle(made.bundle);
    addSent({ id: made.bundle.id, request: text, mine: made.mine });
    const name = [
      '검토꾸러미',
      made.bundle.document.title,
      targetUnit(made.bundle)?.label ?? '',
      nickname,
    ]
      .map(nameFrom)
      .filter(Boolean)
      .join('_');
    download(`${name}.json`, text, 'application/json');
    setSaid(undefined);
    return {
      file: `${name}.json`,
      unit: targetUnit(made.bundle)?.label ?? '',
      categories: usableRows(schema.table).length,
      rulebook: made.bundle.guide?.name,
    };
  };

  const openText = (file: OpenedFile): boolean => {
    if (looksLikeBundle(file.text)) {
      openBundle(file.text);
      return true;
    }
    if (/\.csv$/i.test(file.name)) {
      openTable(file);
      return true;
    }
    const doc = parseXml(file.text);
    if (doc) {
      show(doc, file.name, { saved: true, ...(file.handle ? { handle: file.handle } : {}) });
      if (pending?.mode === 'open')
        importOpinions(pending, { doc, rounds: loadRounds<Round>(fingerprint(doc)) });
      else if (pending) compare(pending, doc);
      return true;
    }
    setScreen({ kind: 'broken', file });
    return false;
  };
  const fail = () =>
    setSaid({ words: '파일을 읽지 못했습니다. 파일이 옮겨졌거나 열려 있는지 확인해 주세요.' });
  const openFile = (file: File) => void readFile(file).then(openText, fail);
  /** 끌어다 놓은 파일. 처음 화면이 아니면 짝이 보낸 파일, 스키마 표, 규칙서만 받는다. */
  const dropped = (file: File) => {
    if (screen.kind === 'start') openFile(file);
    else {
      void readFile(file).then((f) => {
        if (looksLikeBundle(f.text)) openBundle(f.text);
        else if (screen.kind === 'schema' && /\.csv$/i.test(f.name)) openTable(f);
        else if (
          (screen.kind === 'schema' || (screen.kind === 'editor' && settings.schema)) &&
          /\.(md|txt)$/i.test(f.name)
        )
          openRulebook(f);
      }, fail);
    }
  };
  const opener = useRef(dropped);
  useEffect(() => {
    opener.current = dropped;
  });

  // 파일을 아무 데나 떨어뜨려도 브라우저가 이 페이지를 떠나지 않게 한다.
  useEffect(() => {
    const over = (e: DragEvent) => e.preventDefault();
    const drop = (e: DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer?.files[0];
      if (file) opener.current(file);
    };
    window.addEventListener('dragover', over);
    window.addEventListener('drop', drop);
    return () => {
      window.removeEventListener('dragover', over);
      window.removeEventListener('drop', drop);
    };
  }, []);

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
      const handle = await createInFolder(folder, FOLDERS.encoding, name, xml).catch(() => null);
      if (handle) {
        setFolder(await scanFolder(folder.handle));
        saved(doc, name, handle, `${folder.name}/${FOLDERS.encoding}/${name}에 저장했습니다.`);
        return;
      }
    }
    const result = await saveFile('xml', name, xml);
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

  /** 05_데이터에 둘 파일. 폴더를 열었으면 그 자리에, 아니면 내려받는다. */
  const saveData = async (files: readonly { name: string; text: string; type: string }[]) => {
    const names = files.map((f) => f.name).join(', ');
    if (folder) {
      try {
        for (const f of files) await writeData(folder, f.name, f.text);
        setSaid({ words: `${folder.name}/${FOLDERS.data}에 ${names}을(를) 저장했습니다.` });
        return;
      } catch {
        // 엑셀에서 열어 두었거나 쓰기를 허락받지 못했다. 내려받기로 이어 간다.
      }
    }
    for (const [i, f] of files.entries()) {
      // 한꺼번에 내려받으면 뒤의 것을 막는 브라우저가 있어 사이를 둔다.
      if (i > 0) await new Promise((r) => setTimeout(r, 250));
      download(f.name, f.text, f.type);
    }
    setSaid({
      words: `${names}을(를) 내려받았습니다. 다운로드 폴더에서 찾아 프로젝트 폴더의 ${FOLDERS.data} 폴더로 옮겨 두세요.`,
    });
  };
  /** 다른 컴퓨터에서 정하던 것을 이어 하거나, 지난 판정을 요청문의 예시로 다시 쓸 때. */
  const openRecord = async (file: File) => {
    if (!open) return;
    const { text } = await readFile(file);
    const all = readRecord(text, 'ai', open.doc);
    // 기록 파일 하나에 여러 글의 것이 함께 있을 수 있다. 이 글의 것만 가져온다.
    const mine = all?.filter((r) => r.proposals.some((p) => p.range)) ?? [];
    const rounds = mergeRounds(
      mine.map((r) => ({ ...r, id: crypto.randomUUID() })),
      open.rounds,
    );
    const added = rounds.length - open.rounds.length;
    if (added > 0) dispatch({ type: 'edit', doc: open.doc, rounds });
    setSaid({
      words: !all
        ? '판정 기록이 아닌 파일입니다. “AI판정기록.csv”를 골라 주세요.'
        : added > 0
          ? `판정 기록에서 ${added}차례의 제안을 가져왔습니다.`
          : '이 글에 새로 가져올 기록이 없습니다.',
    });
  };
  /** 붙여 넣은 답의 사본. 있던 파일은 덮지 않고 번호를 붙인다. */
  const keepAnswer = async (section: string, answer: string) => {
    const base = `AI제안_${nameFrom(section) || '구획'}`;
    if (folder) {
      for (let n = 1; n < 100; n++) {
        const name = n === 1 ? `${base}.md` : `${base}_${n}.md`;
        const made = await createInFolder(folder, FOLDERS.annotations, name, answer).catch(
          () => undefined,
        );
        if (made) {
          setFolder(await scanFolder(folder.handle));
          return;
        }
        if (made === undefined) break;
      }
    }
    download(`${base}.md`, answer, 'text/markdown');
  };
  const saveRecord = async (by: Proposer) => {
    if (!open) return;
    const name = RECORD_NAMES[by];
    const mine = open.rounds.filter((r) => r.by === by);
    // 읽지 못하면 여기서 멈춘다. 모르고 덮으면 다른 글의 기록이 사라진다.
    const old = folder && (await readData(folder, name));
    await saveData([{ name, text: recordCsv(mine, old), type: 'text/csv' }]);
  };

  const tableSaved = (name: string, handle: FileSystemFileHandle | undefined, words: string) => {
    setSchema((s) => ({ ...s, name, handle, saved: true }));
    setSaid({ words });
  };
  const saveTable = async () => {
    const csv = tableToCsv(schema.table);
    const { name, handle } = schema;
    if (handle) {
      try {
        await writeHandle(handle, csv);
        tableSaved(name, handle, `${name}에 저장했습니다.`);
        return;
      } catch {
        // 엑셀에서 열어 두었거나 파일이 옮겨졌다. 저장할 곳을 다시 고른다.
      }
    }
    if (folder) {
      const made = await createInFolder(folder, FOLDERS.rules, TABLE_NAME, csv).catch(() => null);
      if (made) {
        setFolder(await scanFolder(folder.handle));
        tableSaved(
          TABLE_NAME,
          made,
          `${folder.name}/${FOLDERS.rules}/${TABLE_NAME}에 저장했습니다.`,
        );
        return;
      }
    }
    const result = await saveFile('csv', TABLE_NAME, csv);
    if (result.how === 'file')
      tableSaved(result.name, result.handle, `${result.name}에 저장했습니다.`);
    else if (result.how === 'download') {
      tableSaved(
        TABLE_NAME,
        undefined,
        `${TABLE_NAME}을(를) 내려받았습니다. 다운로드 폴더에서 찾아 프로젝트 폴더의 ${FOLDERS.rules} 폴더로 옮겨 두세요.`,
      );
    }
  };
  const makeRulebook = async () => {
    const name = '규칙서_1판.md';
    const text = rulebookTemplate(schema.table);
    const keep = (handle: FileSystemFileHandle | undefined, words: string) => {
      setSchema((s) => ({ ...s, rulebook: { name, text, handle } }));
      setSaid({ words });
    };
    if (folder) {
      const made = await createInFolder(folder, FOLDERS.rules, name, text).catch(() => null);
      if (made) {
        setFolder(await scanFolder(folder.handle));
        keep(
          made,
          `${folder.name}/${FOLDERS.rules}/${name}을(를) 만들었습니다. 메모장 같은 편집기로 열어 적으세요.`,
        );
        return;
      }
    }
    const result = await saveFile('md', name, text);
    if (result.how === 'file')
      keep(result.handle, `${result.name}을(를) 만들었습니다. 메모장 같은 편집기로 열어 적으세요.`);
    else if (result.how === 'download') {
      setSaid({
        words: `${name}을(를) 내려받았습니다. ${FOLDERS.rules} 폴더로 옮겨 적은 다음 “규칙서 열기”로 열어 두세요.`,
      });
    }
  };

  const latest = useRef({ save, open, saveTable, screen: screen.kind });
  useEffect(() => {
    latest.current = { save, open, saveTable, screen: screen.kind };
  });
  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const { open: now, save: saveNow, screen: where } = latest.current;
      if (where === 'schema' && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (e.target instanceof HTMLElement) e.target.blur();
        window.setTimeout(() => void latest.current.saveTable(), 0);
        return;
      }
      if (!now || where !== 'editor') return;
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
      await openRules(picked);
    } catch {
      setSaid({ words: '폴더를 열지 못했습니다. 파일을 하나씩 열어도 똑같이 할 수 있습니다.' });
    }
  };
  /** 폴더에 스키마 표와 규칙서가 있으면 함께 열어 둔다. */
  const openRules = async (from: ProjectFolder) => {
    const rules = from.files.filter((f) => f.folder === FOLDERS.rules);
    const tableFile = rules.find((f) => f.name === TABLE_NAME);
    const latestBook = latestRulebook(rules.map((f) => f.name));
    const bookFile = rules.find((f) => f.name === latestBook);
    if (!tableFile && !bookFile) return;
    const read = tableFile && readTable((await readFolderFile(tableFile)).text);
    const book = bookFile && (await readFolderFile(bookFile));
    turnSchemaOn();
    if (read && !read.ok) setSaid({ words: `${TABLE_NAME}: ${read.message}` });
    else if (read && isUnsaved(schema)) {
      setSaid({
        words: `저장하지 않은 스키마 표가 남아 있어 폴더의 ${TABLE_NAME}은 열지 않았습니다. 스키마 표 화면의 “CSV 열기”로 열 수 있습니다.`,
      });
    }
    setSchema((s) => ({
      ...s,
      ...(read?.ok && !isUnsaved(s)
        ? { table: read.table, name: TABLE_NAME, handle: tableFile?.handle, saved: true, past: [] }
        : {}),
      ...(book ? { rulebook: { name: book.name, text: book.text, handle: book.handle } } : {}),
    }));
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

  const practiceSchema = () => {
    const doc = parseXml(SCHEMA_PRACTICE.dialogue.text);
    const read = readTable(SCHEMA_PRACTICE.table.text);
    if (!doc || !read.ok) return;
    changeSettings({ ...settings, schema: true, review: true });
    if (isUnsaved(schema)) {
      setSaid({
        words:
          '저장하지 않은 스키마 표가 있어 견본 표로 바꾸지 않았습니다. 나의 표가 메뉴로 나옵니다.',
      });
    } else {
      setSchema((s) => ({
        ...s,
        table: read.table,
        name: SCHEMA_PRACTICE.table.name,
        handle: undefined,
        saved: true,
        past: [...s.past, s.table],
      }));
    }
    show(doc, SCHEMA_PRACTICE.dialogue.name, { saved: true });
  };
  /** 10–12주차의 견본: 세 문단, 네 범주, 규칙서, AI의 답. */
  const practiceProposals = () => {
    const { text, table, rulebook } = PROPOSAL_PRACTICE;
    const doc = parseXml(text.text);
    const read = readTable(table.text);
    if (!doc || !read.ok) return;
    changeSettings({
      ...settings,
      schema: true,
      review: true,
      work: true,
      proposals: true,
      authority: true,
    });
    if (isUnsaved(schema)) {
      setSaid({
        words:
          '저장하지 않은 스키마 표가 있어 견본 표로 바꾸지 않았습니다. 견본의 범주(인물, 서명, 인용, 주장)로 연습하려면 나의 표를 먼저 저장하고 다시 눌러 주세요.',
      });
    } else {
      setSchema((s) => ({
        ...s,
        table: read.table,
        name: table.name,
        handle: undefined,
        saved: true,
        past: [...s.past, s.table],
        rulebook: { ...rulebook },
      }));
    }
    show(doc, text.name, { saved: true });
  };
  const rulebookActions = {
    onOpen: (file: File) => void readFile(file).then(openRulebook, fail),
    onTemplate: () => void makeRulebook(),
  };
  const back = () => setScreen(open ? { kind: 'editor' } : { kind: 'start' });
  const backLabel = open ? '태깅 화면으로' : '처음으로';
  const reviewing = screen.kind === 'start' ? loadReviewing() : null;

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
          onSchema={() => {
            turnSchemaOn();
            setScreen({ kind: 'schema' });
          }}
          onPracticeSchema={practiceSchema}
          onPracticeProposals={practiceProposals}
          reviewing={reviewing ? reviewName(reviewing.request) : undefined}
          onResumeReview={() => {
            if (reviewing) openBundle(reviewing.request);
          }}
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
          schema={settings.schema ? schema : undefined}
          onKeep={(kept) => setSchema((s) => ({ ...s, kept }))}
          onSchemaPage={() => setScreen({ kind: 'schema' })}
          onReview={() => setReviewDialog(true)}
          rulebookActions={rulebookActions}
          onEdit={(doc, rounds) => dispatch({ type: 'edit', doc, rounds })}
          rounds={open.rounds}
          freshRound={freshRound}
          onRecord={(by) => void saveRecord(by).catch(fail)}
          onOpenRecord={(file) => void openRecord(file).catch(fail)}
          onData={(files) => void saveData(files).catch(fail)}
          onKeepAnswer={(section, answer) => void keepAnswer(section, answer).catch(fail)}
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

      {screen.kind === 'schema' && (
        <SchemaPage
          table={schema.table}
          name={schema.name}
          saved={schema.saved}
          canUndo={schema.past.length > 0}
          canUseTags={open !== null && usedTags(open.doc, TAG_NAMES).length > 0}
          backLabel={backLabel}
          onChange={(table) => setSchema((s) => changeTable(s, table))}
          onUndo={() => setSchema(undoTable)}
          onOpen={(file) => void readFile(file).then(openTable, fail)}
          onFromTags={() => {
            if (!open) return;
            const used = usedTags(open.doc, TAG_NAMES).map((u) => {
              const el = findElement(open.doc.root, u.keys[0] ?? -1);
              return {
                element: u.spec.element,
                type: u.spec.type,
                example: el ? plainText(el) : '',
              };
            });
            setSchema((s) => changeTable(s, fromUsedTags(used)));
          }}
          onSave={() => void saveTable()}
          onBack={back}
        >
          {open && usableRows(schema.table).length > 0 && (
            <StrayList
              doc={open.doc}
              table={schema.table}
              past={schema.past}
              kept={schema.kept}
              onKeep={(kept) => setSchema((s) => ({ ...s, kept }))}
              onEdit={(doc, words) => {
                dispatch({ type: 'edit', doc });
                if (words) setSaid({ words });
              }}
              onSelect={back}
            />
          )}
          <section className="rulebook-section">
            <h2>규칙서</h2>
            <p className="hint">
              {schema.rulebook
                ? `${schema.rulebook.name}을(를) 열어 두었습니다. 태깅 화면의 “규칙서” 칸에서 읽을 수 있습니다.`
                : '범주마다 언제 표시하고 언제 표시하지 않는지는 규칙서에 적습니다. 양식을 만들면 위의 정의와 예가 옮겨집니다.'}
            </p>
            <RulebookButtons file={schema.rulebook} {...rulebookActions} />
          </section>
        </SchemaPage>
      )}
      {screen.kind === 'review' && (
        <ReviewScreen
          key={screen.bundle.id}
          bundle={screen.bundle}
          draft={screen.draft}
          nickname={nickname}
          onNickname={changeNickname}
          backLabel={open ? '나의 문서로' : '처음으로'}
          onBack={back}
          onSay={(words) => setSaid({ words })}
        />
      )}
      {screen.kind === 'opinion' && (
        <OpinionScreen
          key={screen.bundle.id}
          bundle={screen.bundle}
          draft={screen.draft}
          nickname={nickname}
          onNickname={changeNickname}
          backLabel={open ? '나의 문서로' : '처음으로'}
          onBack={back}
          onSay={(words) => setSaid({ words })}
        />
      )}
      {screen.kind === 'compare' && (
        <CompareScreen
          key={screen.data.request.id}
          data={screen.data}
          backLabel={open ? '나의 문서로' : '처음으로'}
          onBack={back}
          onSay={(words) => setSaid({ words })}
        />
      )}
      {reviewDialog && open && (
        <ReviewDialog
          doc={open.doc}
          table={schema.table}
          rulebook={schema.rulebook}
          nickname={nickname}
          onNickname={changeNickname}
          onMake={(key, book) =>
            makeBundle(key, book).catch(() => {
              fail();
              return undefined;
            })
          }
          onMakeOpen={(section, book) =>
            makeOpenBundle(section, book).catch(() => {
              fail();
              return undefined;
            })
          }
          onFindRulebook={findRulebook}
          onOpen={openFile}
          onRulebook={rulebookActions.onOpen}
          onClose={() => setReviewDialog(false)}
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
