import { useMemo, useState } from 'react';
import { dropUnusedCategories } from '../core/schema-table/ana.ts';
import { straysOf, unitList } from '../core/schema-table/marks.ts';
import { EMPTY_TABLE, rowFor, usableRows } from '../core/schema-table/table.ts';
import { genreInUse, type Genre } from '../core/structure/kinds.ts';
import { outlineOf } from '../core/structure/outline.ts';
import { structuralUnit } from '../core/structure/unit.ts';
import { readHeader } from '../core/tei/header.ts';
import { unitContaining } from '../core/tei/units.ts';
import { lineOfNode } from '../core/validation/explain.ts';
import { fixesFor } from '../core/validation/fixes.ts';
import { parseXml } from '../core/xml/parse.ts';
import { nodeAt } from '../core/xml/serialize.ts';
import { isElement, pathTo, type XmlDocument } from '../core/xml/tree.ts';
import type { Settings } from '../platform/storage.ts';
import { AimBar } from './AimBar.tsx';
import { CardLink } from './CardLink.tsx';
import { CodeView } from './CodeView.tsx';
import { Dialog } from './Dialog.tsx';
import { HeaderForm } from './HeaderForm.tsx';
import { Outline } from './Outline.tsx';
import { Reader } from './Reader.tsx';
import { RulebookPanel, type RulebookActions } from './Rulebook.tsx';
import { SchemaMenu } from './SchemaMenu.tsx';
import { SchemaPanel } from './SchemaPanel.tsx';
import type { SchemaState } from './schemaState.ts';
import { StrayList } from './StrayList.tsx';
import { StatusBar } from './StatusBar.tsx';
import { StructureMenu } from './StructureMenu.tsx';
import { StructurePanel } from './StructurePanel.tsx';
import { TagMenu } from './TagMenu.tsx';
import { TagPanel } from './TagPanel.tsx';
import { useAim, type Picking } from './useAim.ts';
import {
  fingerprint,
  linesById,
  isOpen,
  openCount,
  placeOf,
  type Round,
} from '../core/proposals/proposal.ts';
import { dropUnusedProposers, type Proposer } from '../core/proposals/provenance.ts';
import { recordsOf, tableLine } from '../core/records/records.ts';
import type { Hit } from '../core/search/search.ts';
import { sectionsOf } from '../core/sections/sections.ts';
import type { Overlay, Picked } from './Reader.tsx';
import { byHand, SUMMARY_HEAD, summaryLine } from '../core/proposals/record.ts';
import { copyText } from '../platform/files.ts';
import { PROPOSAL_PRACTICE } from '../practice/index.ts';
import { FacePage } from './FacePage.tsx';
import { FileButton } from './FileButton.tsx';
import { PromptPage } from './PromptPage.tsx';
import { TakeDialog } from './TakeDialog.tsx';
import { trimRange } from '../core/tei/tagging.ts';
import { FindPanel } from './FindPanel.tsx';
import { EMPTY_FIND, hitId } from './findState.ts';
import { ProposalPanel, type Fixing } from './ProposalPanel.tsx';
import { SectionsPanel } from './SectionsPanel.tsx';
import { TallyPage } from './TallyPage.tsx';
import { entriesOf } from '../core/authority/authority.ts';
import { AuthorityPanel, type Writing } from './AuthorityPanel.tsx';
import { ExportPage, type DataFile } from './ExportPage.tsx';
import { LinkField } from './LinkField.tsx';
import { NamesPage } from './NamesPage.tsx';
import { TargetCounts } from './TargetCounts.tsx';
import { useValidation } from './useValidation.ts';

interface Props {
  readonly doc: XmlDocument;
  readonly name: string;
  readonly dirty: boolean;
  readonly canUndo: boolean;
  readonly canRedo: boolean;
  /** 방금 주석을 옮긴 수. 유효함이 확인되면 크게 알려 준다. */
  readonly converted: number | undefined;
  /** 구조를 나누는 연습으로 연 문서. */
  readonly startWithStructure: boolean;
  readonly settings: Settings;
  /** 스키마 표를 켰을 때만 있다. */
  readonly schema: SchemaState | undefined;
  readonly onKeep: (kept: readonly string[]) => void;
  readonly onSchemaPage: () => void;
  readonly onReview: () => void;
  readonly rulebookActions: RulebookActions;
  readonly onSettings: (s: Settings) => void;
  readonly onEdit: (doc: XmlDocument, rounds?: readonly Round[]) => void;
  /** 짝의 의견과 AI의 제안. */
  readonly rounds: readonly Round[];
  /** 방금 가져온 묶음. 열리면 그 카드부터 보인다. */
  readonly freshRound: string | undefined;
  readonly onRecord: (by: Proposer) => void;
  /** 판정 기록 파일을 다시 연다. */
  readonly onOpenRecord: (file: File) => void;
  /** 05_데이터에 둘 표를 저장한다. */
  readonly onData: (files: readonly DataFile[]) => void;
  readonly onKeepAnswer: (section: string, answer: string) => void;
  readonly onUndo: () => void;
  readonly onRedo: () => void;
  readonly onSave: (xml: string) => void;
  readonly onSaveAs: (xml: string) => void;
  readonly onImport: () => void;
  readonly onHome: () => void;
  readonly onCard: (n: number) => void;
  readonly onSay: (words: string) => void;
}
type Panel =
  | 'tags'
  | 'structure'
  | 'sections'
  | 'find'
  | 'proposals'
  | 'authority'
  | 'rules'
  | 'header'
  | 'code';
/** 본문 자리에 놓이는 화면. */
type Work = 'text' | 'tally' | 'prompt' | 'face' | 'names' | 'export';
type Menu = 'tags' | 'structure';

/** 연습 문서이면 미리 받아 둔 AI의 답. 채팅 AI 없이도 끝까지 해 볼 수 있다. */
const practiceAnswer = (doc: XmlDocument): string | undefined => {
  const practice = parseXml(PROPOSAL_PRACTICE.text.text);
  return practice && fingerprint(practice) === fingerprint(doc)
    ? PROPOSAL_PRACTICE.answer.text
    : undefined;
};

export function Editor(props: Props) {
  const { doc, settings, schema } = props;
  /** 아무도 쓰지 않게 된 범주의 이름은 헤더에서도 뺀다. */
  const onEdit = (next: XmlDocument, rounds?: readonly Round[]) =>
    props.onEdit(dropUnusedProposers(dropUnusedCategories(next)), rounds);
  const { serialized, checked } = useValidation(doc);
  const [panel, setPanel] = useState<Panel>(props.startWithStructure ? 'structure' : 'tags');
  const [codeOpened, setCodeOpened] = useState(false);
  const [selected, setSelected] = useState<number>();
  const [picked, setPicked] = useState<Picking & { readonly menu: Menu }>();
  const [genre, setGenre] = useState<Genre | undefined>(() => genreInUse(doc));
  const [onlyOutline, setOnlyOutline] = useState(false);
  const [more, setMore] = useState(false);
  const { aiming, aim, hit, cancel } = useAim(doc);
  // 표가 비어 있으면 처음의 일곱 요소를 그대로 쓴다.
  const table = schema && usableRows(schema.table).length > 0 ? schema.table : undefined;
  const strays = table
    ? straysOf(doc, table).filter((s) => !schema?.kept.includes(s.id)).length
    : 0;
  const [work, setWork] = useState<Work>('text');
  const [taking, setTaking] = useState(false);
  const [finding, setFinding] = useState(EMPTY_FIND);
  const [hits, setHits] = useState<readonly Hit[]>([]);
  const [roundId, setRoundId] = useState(props.freshRound);
  const [card, setCard] = useState<string>();
  const [fixing, setFixing] = useState<Fixing>();
  const [fresh, setFresh] = useState<string>();
  if (props.freshRound !== undefined && props.freshRound !== fresh) {
    setFresh(props.freshRound);
    setRoundId(props.freshRound);
    setCard(undefined);
    setPanel('proposals');
    setWork('text');
  }
  const { rounds } = props;
  const round = rounds.find((r) => r.id === roundId) ?? rounds.at(-1);
  const left = rounds.reduce((n, r) => n + openCount(r), 0);
  const fullTable = schema?.table ?? EMPTY_TABLE;
  const records = useMemo(() => recordsOf(doc, fullTable), [doc, fullTable]);
  const entries = useMemo(() => entriesOf(doc), [doc]);
  const [writing, setWriting] = useState<Writing>();
  const [namesCategory, setNamesCategory] = useState<string>();
  /** 이름 모아 보기에서 고른 자리들을 본문에서 차례로 본다. */
  const [tour, setTour] = useState<{ readonly keys: readonly number[]; readonly at: number }>();
  const step = (keys: readonly number[], at: number) => {
    setTour({ keys, at });
    setSelected(keys[at]);
    setPanel('tags');
    setWork('text');
  };
  const chosenRecord =
    selected === undefined ? undefined : records.find((r) => r.mark.key === selected && r.quote);
  /** 정하지 않은 제안과 찾은 말을 본문 위에 겹쳐 보인다. */
  const overlays = useMemo((): Overlay[] => {
    if (panel === 'find') {
      return hits.map((h) => ({
        unitKey: h.line,
        start: h.start,
        end: h.end,
        id: hitId(h),
        look: 'found',
        on: finding.at === hitId(h),
        label: '찾은 말',
      }));
    }
    if (!round) return [];
    const open = round.proposals.filter(isOpen);
    const now = open.find((p) => p.id === card) ?? open[0];
    return open.flatMap((p) => {
      const at = placeOf(doc, p);
      return at
        ? [
            {
              unitKey: at.line.el.key,
              start: at.start,
              end: at.end,
              id: p.id,
              look: 'proposal' as const,
              on: panel === 'proposals' && p === now,
              label: `${p.category}?`,
            },
          ]
        : [];
    });
  }, [panel, hits, finding.at, round, card, doc]);
  const [welcome, setWelcome] = useState(props.converted !== undefined);

  // 고칠 곳이 있다가 모두 사라진 순간을 기뻐한다.
  const [hadErrors, setHadErrors] = useState(false);
  const [mended, setMended] = useState(false);
  if (checked.state === 'invalid' && (!hadErrors || mended)) {
    setHadErrors(true);
    setMended(false);
  }
  if (checked.state === 'valid' && hadErrors) {
    setHadErrors(false);
    setMended(true);
  }

  /** 고른 것이 무엇인지에 따라 옆 칸을 맞춘다. 코드 보기는 그대로 둔다. */
  const select = (key: number | undefined, inside = doc) => {
    setPicked(undefined);
    setSelected(key);
    if (key === undefined) return;
    const el = structuralUnit(inside, key);
    // 이 단위에 붙이는 범주가 있으면, 구조를 나누던 중이 아닌 한 범주를 먼저 보인다.
    const mine = el !== undefined && table?.rows.some((r) => r.element === el.name);
    setPanel((p) =>
      p === 'code'
        ? p
        : el && settings.structure && (!mine || p === 'structure')
          ? 'structure'
          : 'tags',
    );
  };
  const finish = (next: XmlDocument, key: number) => {
    window.getSelection()?.removeAllRanges();
    onEdit(next);
    select(key, next);
  };
  const closeMenu = () => {
    setPicked(undefined);
    cancel();
    window.getSelection()?.removeAllRanges();
  };

  /** 작업일지의 "인공지능 사용 기록"에 붙일 한 줄. */
  const copyUse = (r: Round, head: boolean) => {
    const line = summaryLine(r, r.restored ? undefined : byHand(r, records));
    const top = [tableLine(SUMMARY_HEAD), tableLine(SUMMARY_HEAD.map(() => '---'))];
    void copyText([...(head ? top : []), line].join('\n')).then((ok) =>
      props.onSay(
        ok
          ? '사용 기록을 복사했습니다. 작업일지에 붙여 넣으세요.'
          : `복사하지 못했습니다. 이 줄을 옮겨 적어 주세요: ${line}`,
      ),
    );
  };
  const takeRound = (next: Round, words: string) => {
    onEdit(doc, [...rounds, next]);
    setTaking(false);
    setRoundId(next.id);
    setCard(undefined);
    show('proposals');
    props.onSay(words);
  };

  /** 고쳐서 받아들이는 중에 본문에서 다시 고른 구간. */
  const refix = (p: Picked) => {
    const line = [...linesById(doc)].find(([, u]) => u.el.key === p.unitKey);
    if (!fixing || !line) return;
    const range = trimRange(line[1].text, p);
    if (range.start < range.end)
      setFixing({
        ...fixing,
        source: line[0],
        ...range,
        quote: line[1].text.slice(range.start, range.end),
      });
    window.getSelection()?.removeAllRanges();
  };

  const show = (next: Panel) => {
    setPanel(next);
    setFixing(undefined);
    if (next === 'authority') setWork('names');
    else if (next !== 'code' && next !== 'header') setWork('text');
    if (next === 'code') setCodeOpened(true);
  };
  const change = (next: XmlDocument, said?: string) => {
    onEdit(next);
    if (said) props.onSay(said);
  };
  const place = selected === undefined ? undefined : serialized.spans.get(selected);
  const errorKeys = checked.errors.flatMap((e) => e.nodeKey ?? []);
  const errorLines = [...new Set(errorKeys.flatMap((key) => lineOfNode(serialized, key) ?? []))];

  const selectAt = (offset: number) => {
    const key = nodeAt(serialized.spans, offset);
    const path = key === undefined ? [] : pathTo(doc.root, key);
    const el = path.findLast((n) => isElement(n));
    if (el && (unitContaining(doc, el.key) || structuralUnit(doc, el.key))) setSelected(el.key);
  };
  const title = readHeader(doc).title;

  return (
    <div className={`editor panel-${panel}${onlyOutline ? ' only-outline' : ''}`}>
      <header className="topbar" data-keep-pick="">
        <button type="button" className="quiet" onClick={props.onHome}>
          처음으로
        </button>
        <div className="doc-name">
          <b>{title}</b>
          <small>
            {props.name}
            {props.dirty && ' · 저장하지 않은 변경 있음'}
          </small>
        </div>
        <button type="button" disabled={!props.canUndo} onClick={props.onUndo}>
          되돌리기
        </button>
        <button type="button" disabled={!props.canRedo} onClick={props.onRedo}>
          다시 하기
        </button>
        {schema && (
          <button type="button" onClick={props.onSchemaPage}>
            스키마 표
          </button>
        )}
        {(settings.work || settings.authority) && (
          <button type="button" aria-pressed={work === 'tally'} onClick={() => setWork('tally')}>
            집계
          </button>
        )}
        {settings.authority && (
          <button type="button" aria-pressed={work === 'export'} onClick={() => setWork('export')}>
            데이터 꺼내기
          </button>
        )}
        {settings.review && (
          <button type="button" onClick={props.onReview}>
            동료 검토
          </button>
        )}
        <button type="button" onClick={() => setMore(true)}>
          더 보기
        </button>
        <button type="button" className="primary" onClick={() => props.onSave(serialized.text)}>
          저장
        </button>
      </header>

      <main className="page">
        {aiming && <AimBar units={unitList(doc)} onPick={hit} onCancel={cancel} />}
        {checked.state === 'valid' && (welcome || mended) && (
          <aside className="celebrate" role="status">
            <p>
              <b>
                {mended
                  ? '내 손으로 고쳤습니다. 이제 유효한 TEI 문서입니다.'
                  : '유효한 TEI 문서가 되었습니다.'}
              </b>
              {!mended &&
                (props.converted
                  ? ` 주석 ${props.converted}건이 태그로 옮겨졌습니다. 전 세계의 연구자들이 쓰는 형식으로 나의 읽기가 기록되었습니다.`
                  : ' 본문에서 구간을 골라 이름을 붙여 보세요.')}
            </p>
            <button type="button" onClick={() => show('code')}>
              코드 보기
            </button>
            <button
              type="button"
              className="quiet"
              onClick={() => {
                setWelcome(false);
                setMended(false);
              }}
            >
              닫기
            </button>
          </aside>
        )}
        {!onlyOutline && work === 'tally' && (
          <TallyPage
            records={records}
            table={fullTable}
            sections={sectionsOf(doc)}
            onBack={() => setWork('text')}
            onSay={props.onSay}
            {...(settings.authority && {
              targets: (skipLow: boolean) => (
                <TargetCounts
                  records={records}
                  entries={entries}
                  skipLow={skipLow}
                  onSay={props.onSay}
                />
              ),
            })}
          />
        )}
        {!onlyOutline && work === 'names' && (
          <NamesPage
            doc={doc}
            records={records}
            entries={entries}
            category={namesCategory}
            onCategory={setNamesCategory}
            onNew={(draft) => {
              setPanel('authority');
              setWriting({ draft });
            }}
            onTour={step}
            onEdit={change}
            onBack={() => setWork('text')}
            onSay={props.onSay}
          />
        )}
        {!onlyOutline && work === 'export' && (
          <ExportPage
            source={{ title, records, entries, sections: sectionsOf(doc) }}
            onData={props.onData}
            onBack={() => setWork('text')}
          />
        )}
        {!onlyOutline && work === 'text' && tour && tour.keys[tour.at] === selected && (
          <nav className="tour" aria-label="자리를 차례로 보기">
            <b>
              {tour.keys.length}건 가운데 {tour.at + 1}번째
            </b>
            <button
              type="button"
              disabled={tour.at === 0}
              onClick={() => step(tour.keys, tour.at - 1)}
            >
              이전 자리
            </button>
            <button
              type="button"
              disabled={tour.at === tour.keys.length - 1}
              onClick={() => step(tour.keys, tour.at + 1)}
            >
              다음 자리
            </button>
            <button type="button" className="quiet" onClick={() => show('authority')}>
              이름 목록으로
            </button>
          </nav>
        )}
        {!onlyOutline && work === 'prompt' && (
          <PromptPage
            doc={doc}
            table={fullTable}
            rulebook={schema?.rulebook?.text ?? ''}
            rounds={rounds}
            onBack={() => setWork('text')}
            onTake={() => setTaking(true)}
            onSay={props.onSay}
          />
        )}
        {!onlyOutline && work === 'face' && round && (
          <FacePage
            doc={doc}
            table={fullTable}
            rounds={rounds}
            round={round}
            onRound={setRoundId}
            onCard={(id) => {
              setPanel('proposals');
              setCard(id);
            }}
            onMine={(m) => {
              const hit = records.find(
                (r) => r.lineId === m.source && r.quote === m.quote && r.mark.element === m.element,
              );
              setWork('text');
              if (hit) setSelected(hit.mark.key);
              else props.onSay('이 표시는 그 뒤에 바뀌었거나 떼어졌습니다.');
            }}
            onBack={() => setWork('text')}
            onSay={props.onSay}
          />
        )}
        {onlyOutline ? (
          <section className="outline-page" aria-label="개요만 보기">
            <header>
              <h2>개요만 보기</h2>
              <button type="button" onClick={() => setOnlyOutline(false)}>
                본문 다시 보기
              </button>
            </header>
            <p className="hint">
              본문을 가렸습니다. 나무의 모양만으로 어떤 갈래의 글인지 짐작해 보세요.
            </p>
            <Outline nodes={outlineOf(doc)} excerpts={false} />
          </section>
        ) : work !== 'text' ? null : (
          <Reader
            doc={doc}
            nameFor={(m) => rowFor(fullTable, m)?.name}
            overlays={overlays}
            onOverlay={(id) => {
              if (panel === 'find') setFinding({ ...finding, at: id });
              else {
                setPanel('proposals');
                setCard(id);
              }
            }}
            selected={selected}
            picked={picked?.ranges ?? []}
            problems={new Set(errorKeys)}
            labels={settings.tagLabels}
            onAim={aiming ? hit : undefined}
            onSelect={select}
            onPick={(ranges, at) => {
              const [one] = ranges;
              if (fixing && one) {
                refix(one);
                return;
              }
              setSelected(undefined);
              const menu = settings.structure && panel === 'structure' ? 'structure' : 'tags';
              setPicked({ ranges, at, menu });
            }}
          />
        )}
      </main>

      <aside className="side" data-keep-pick="">
        <nav role="tablist" aria-label="옆 칸">
          {(
            [
              ['tags', '태그'],
              ...(settings.structure ? ([['structure', '구조']] as const) : []),
              ...(settings.work
                ? ([
                    ['sections', '구획'],
                    ['find', '찾기'],
                  ] as const)
                : []),
              ...(settings.proposals || rounds.length > 0
                ? ([['proposals', left > 0 ? `제안 ${left}` : '제안']] as const)
                : []),
              ...(settings.authority ? ([['authority', '전거']] as const) : []),
              ...(schema ? ([['rules', '규칙서']] as const) : []),
              ['header', '헤더 보기'],
              ['code', '코드 보기'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={panel === key}
              onClick={() => show(key)}
            >
              {label}
            </button>
          ))}
        </nav>
        {panel === 'tags' && table && schema && (
          <div className="schema-panel">
            <SchemaPanel
              doc={doc}
              table={table}
              selected={selected}
              onSelect={setSelected}
              onEdit={change}
              onSay={props.onSay}
              onAim={aim}
              decisions
            />
            {selected === undefined && (
              <StrayList
                doc={doc}
                table={table}
                past={schema.past}
                kept={schema.kept}
                onKeep={props.onKeep}
                onEdit={change}
                onSelect={setSelected}
              />
            )}
          </div>
        )}
        {panel === 'tags' && !table && (
          <>
            {schema && (
              <p className="ask">
                스키마 표에 범주를 적으면 태깅 메뉴가 나의 범주로 바뀝니다.{' '}
                <button type="button" onClick={props.onSchemaPage}>
                  스키마 표 적기
                </button>
              </p>
            )}
            <TagPanel doc={doc} selected={selected} onSelect={setSelected} onEdit={change} />
          </>
        )}
        {panel === 'tags' && settings.authority && chosenRecord && (
          <LinkField doc={doc} entries={entries} record={chosenRecord} onEdit={change} />
        )}
        {panel === 'authority' && (
          <AuthorityPanel
            doc={doc}
            records={records}
            entries={entries}
            writing={writing}
            onWriting={setWriting}
            onEdit={change}
          />
        )}
        {panel === 'sections' && (
          <SectionsPanel
            doc={doc}
            table={fullTable}
            records={records}
            onEdit={change}
            onSelect={setSelected}
            onSay={props.onSay}
          />
        )}
        {panel === 'find' && (
          <FindPanel
            doc={doc}
            table={fullTable}
            records={records}
            state={finding}
            onState={setFinding}
            onHits={setHits}
            onMark={(h, at) =>
              setPicked({
                ranges: [{ unitKey: h.line, start: h.start, end: h.end }],
                at,
                menu: 'tags',
              })
            }
            onSay={props.onSay}
          />
        )}
        {panel === 'proposals' && (
          <ProposalPanel
            doc={doc}
            table={fullTable}
            rulebook={schema?.rulebook}
            rounds={rounds}
            round={round}
            onRound={(id) => {
              setRoundId(id);
              setCard(undefined);
              setFixing(undefined);
            }}
            current={card}
            onCurrent={(id) => {
              setCard(id);
              setFixing(undefined);
            }}
            fixing={fixing}
            onFixing={setFixing}
            onEdit={onEdit}
            onSay={props.onSay}
            empty={
              <p className="hint">
                아직 가져온 제안이 없습니다. 요청문을 만들어 채팅 AI에 붙여 넣고, 돌아온 답을
                가져오세요. 이 앱이 AI를 부르지는 않습니다.
              </p>
            }
            tools={
              settings.proposals && (
                <div className="proposal-tools">
                  <button
                    type="button"
                    aria-pressed={work === 'prompt'}
                    onClick={() => setWork('prompt')}
                  >
                    요청문 만들기
                  </button>
                  <button type="button" onClick={() => setTaking(true)}>
                    제안 가져오기
                  </button>
                  {round?.by === 'ai' && (
                    <button
                      type="button"
                      aria-pressed={work === 'face'}
                      onClick={() => setWork('face')}
                    >
                      견주어 보기
                    </button>
                  )}
                  <FileButton
                    accept=".csv"
                    label="판정 기록 다시 열기"
                    className="quiet"
                    onFile={props.onOpenRecord}
                  >
                    판정 기록 다시 열기
                  </FileButton>
                </div>
              )
            }
            actions={(r) => (
              <>
                <button type="button" onClick={() => props.onRecord(r.by)}>
                  판정 기록 저장
                </button>
                {r.by === 'ai' && (
                  <>
                    <button type="button" onClick={() => copyUse(r, false)}>
                      사용 기록 한 줄 복사
                    </button>
                    <button type="button" className="quiet" onClick={() => copyUse(r, true)}>
                      표의 머리까지 복사
                    </button>
                    {!r.restored && (
                      <p className="hint">가져온 뒤 손으로 더한 표시 {byHand(r, records)}건</p>
                    )}
                  </>
                )}
              </>
            )}
          />
        )}
        {panel === 'rules' && schema && (
          <RulebookPanel file={schema.rulebook} {...props.rulebookActions} />
        )}
        {panel === 'structure' && (
          <StructurePanel
            doc={doc}
            selected={selected}
            onSelect={setSelected}
            onEdit={change}
            onSay={props.onSay}
            onMenu={(ranges, at) => setPicked({ ranges, at, menu: 'structure' })}
            onOnlyOutline={() => {
              setPicked(undefined);
              setOnlyOutline(true);
            }}
          />
        )}
        {panel === 'header' && <HeaderForm doc={doc} onEdit={onEdit} />}
        {codeOpened && (
          <div className="code-panel" hidden={panel !== 'code'}>
            <p className="hint">
              줄을 누르면 본문의 그 자리로 갑니다. <CardLink number={5} onOpen={props.onCard} />
            </p>
            <CodeView
              text={serialized.text}
              name={props.name}
              focus={place && { from: place.start, to: place.end }}
              errorLines={errorLines}
              editable={settings.editCode}
              onClick={selectAt}
              onEdited={(text) => {
                const next = parseXml(text);
                if (next) props.onEdit(next);
                return next !== null;
              }}
            />
          </div>
        )}
      </aside>

      <StatusBar
        checked={checked}
        source={serialized.text}
        strays={strays}
        onStrays={() => {
          setSelected(undefined);
          setPanel('tags');
        }}
        fixesFor={(e) => fixesFor(doc, e)}
        onGo={(e) => {
          if (e.nodeKey !== undefined) setSelected(e.nodeKey);
          show('code');
        }}
        onFix={(f) => {
          onEdit(f.apply(doc));
          props.onSay('고쳤습니다. 다시 검사합니다.');
        }}
      />

      {picked?.menu === 'tags' && table && (
        <SchemaMenu
          key={picked.ranges.map((r) => `${r.unitKey}/${r.start}/${r.end}`).join()}
          doc={doc}
          table={table}
          picked={picked.ranges}
          at={picked.at}
          hidden={aiming}
          onAim={aim}
          onPick={(ranges) => setPicked({ ...picked, ranges })}
          onClose={closeMenu}
          onDone={finish}
          onStructure={
            settings.structure ? () => setPicked({ ...picked, menu: 'structure' }) : undefined
          }
        />
      )}
      {picked?.menu === 'tags' && !table && (
        <TagMenu
          doc={doc}
          picked={picked.ranges}
          at={picked.at}
          onPick={(ranges) => setPicked({ ...picked, ranges })}
          onClose={closeMenu}
          onDone={finish}
          onStructure={
            settings.structure ? () => setPicked({ ...picked, menu: 'structure' }) : undefined
          }
        />
      )}
      {picked?.menu === 'structure' && (
        <StructureMenu
          key={picked.ranges.map((r) => `${r.unitKey}/${r.start}/${r.end}`).join()}
          doc={doc}
          picked={picked.ranges}
          at={picked.at}
          genre={genre}
          onGenre={setGenre}
          onClose={closeMenu}
          onDone={finish}
          onTags={() => setPicked({ ...picked, menu: 'tags' })}
        />
      )}

      {more && (
        <Dialog title="더 보기" onClose={() => setMore(false)}>
          <div className="more">
            <h3>문서</h3>
            <button
              type="button"
              onClick={() => {
                setMore(false);
                props.onSaveAs(serialized.text);
              }}
            >
              다른 이름으로 저장
            </button>
            <button
              type="button"
              onClick={() => {
                setMore(false);
                props.onImport();
              }}
            >
              주석 더 가져오기
            </button>
            <h3>원리 카드</h3>
            <p>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <CardLink key={n} number={n} onOpen={props.onCard} />
              ))}
            </p>
            <h3>기능 켜고 끄기</h3>
            <label className="check">
              <input
                type="checkbox"
                checked={settings.structure}
                onChange={(e) => {
                  props.onSettings({ ...settings, structure: e.target.checked });
                  setOnlyOutline(false);
                  setPanel(e.target.checked ? 'structure' : 'tags');
                }}
              />
              구조 메뉴와 개요 보기 (글을 발언, 절, 조목 같은 단위로 묶습니다)
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={settings.schema}
                onChange={(e) => {
                  props.onSettings({ ...settings, schema: e.target.checked });
                  setPanel('tags');
                }}
              />
              스키마 표와 규칙서 (내가 정한 범주가 태깅 메뉴가 됩니다)
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={settings.review}
                onChange={(e) => props.onSettings({ ...settings, review: e.target.checked })}
              />
              동료 검토 (짝과 파일을 주고받아 두 사람의 표시를 견줍니다)
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={settings.work}
                onChange={(e) => {
                  props.onSettings({ ...settings, work: e.target.checked });
                  setPanel(e.target.checked ? 'sections' : 'tags');
                  setWork('text');
                }}
              />
              구획, 찾기, 집계 (긴 글을 나누어 작업하고 빠뜨린 것을 되짚습니다)
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={settings.proposals}
                onChange={(e) => {
                  props.onSettings({ ...settings, proposals: e.target.checked });
                  setPanel(e.target.checked ? 'proposals' : 'tags');
                  setWork('text');
                }}
              />
              AI의 제안 (요청문을 만들고, 답을 가져와 하나씩 정합니다)
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={settings.authority}
                onChange={(e) => {
                  props.onSettings({ ...settings, authority: e.target.checked });
                  setPanel(e.target.checked ? 'authority' : 'tags');
                  setWork(e.target.checked ? 'names' : 'text');
                }}
              />
              전거 표와 데이터 꺼내기 (같은 대상의 여러 이름을 묶고, 표시를 표로 꺼냅니다)
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={settings.tagLabels}
                onChange={(e) => props.onSettings({ ...settings, tagLabels: e.target.checked })}
              />
              본문에 태그의 이름표 보이기
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={settings.editCode}
                onChange={(e) => props.onSettings({ ...settings, editCode: e.target.checked })}
              />
              코드 직접 고치기 (코드 보기에서 글자를 고칠 수 있게 됩니다)
            </label>
          </div>
        </Dialog>
      )}
      {taking && (
        <TakeDialog
          doc={doc}
          table={fullTable}
          rounds={rounds}
          sample={practiceAnswer(doc)}
          onRound={takeRound}
          onKeepAnswer={props.onKeepAnswer}
          onSay={props.onSay}
          onClose={() => setTaking(false)}
        />
      )}
    </div>
  );
}
