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
import { linesById, isOpen, openCount, placeOf, type Round } from '../core/proposals/proposal.ts';
import { dropUnusedProposers, type Proposer } from '../core/proposals/provenance.ts';
import { recordsOf } from '../core/records/records.ts';
import type { Hit } from '../core/search/search.ts';
import { sectionsOf } from '../core/sections/sections.ts';
import type { Overlay, Picked } from './Reader.tsx';
import { trimRange } from '../core/tei/tagging.ts';
import { FindPanel } from './FindPanel.tsx';
import { EMPTY_FIND, hitId } from './findState.ts';
import { ProposalPanel, type Fixing } from './ProposalPanel.tsx';
import { SectionsPanel } from './SectionsPanel.tsx';
import { TallyPage } from './TallyPage.tsx';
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
  readonly onUndo: () => void;
  readonly onRedo: () => void;
  readonly onSave: (xml: string) => void;
  readonly onSaveAs: (xml: string) => void;
  readonly onImport: () => void;
  readonly onHome: () => void;
  readonly onCard: (n: number) => void;
  readonly onSay: (words: string) => void;
}
type Panel = 'tags' | 'structure' | 'sections' | 'find' | 'proposals' | 'rules' | 'header' | 'code';
/** 본문 자리에 놓이는 화면. */
type Work = 'text' | 'tally';
type Menu = 'tags' | 'structure';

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
    if (next !== 'code' && next !== 'header') setWork('text');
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
        {settings.work && (
          <button type="button" aria-pressed={work === 'tally'} onClick={() => setWork('tally')}>
            집계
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
              ...(rounds.length > 0
                ? ([['proposals', left > 0 ? `제안 ${left}` : '제안']] as const)
                : []),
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
            empty={<p className="hint">아직 가져온 제안이 없습니다.</p>}
            actions={(r) => (
              <button type="button" onClick={() => props.onRecord(r.by)}>
                판정 기록 저장
              </button>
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
    </div>
  );
}
