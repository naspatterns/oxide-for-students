import { useState } from 'react';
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
import { CardLink } from './CardLink.tsx';
import { CodeView } from './CodeView.tsx';
import { Dialog } from './Dialog.tsx';
import { HeaderForm } from './HeaderForm.tsx';
import { Outline } from './Outline.tsx';
import { Reader, type Picked } from './Reader.tsx';
import { StatusBar } from './StatusBar.tsx';
import { StructureMenu } from './StructureMenu.tsx';
import { StructurePanel } from './StructurePanel.tsx';
import { TagMenu } from './TagMenu.tsx';
import { TagPanel } from './TagPanel.tsx';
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
  readonly onSettings: (s: Settings) => void;
  readonly onEdit: (doc: XmlDocument) => void;
  readonly onUndo: () => void;
  readonly onRedo: () => void;
  readonly onSave: (xml: string) => void;
  readonly onSaveAs: (xml: string) => void;
  readonly onImport: () => void;
  readonly onHome: () => void;
  readonly onCard: (n: number) => void;
  readonly onSay: (words: string) => void;
}
type Panel = 'tags' | 'structure' | 'header' | 'code';
type Menu = 'tags' | 'structure';
interface Picking {
  readonly ranges: readonly Picked[];
  readonly at: DOMRect;
  readonly menu: Menu;
}

export function Editor(props: Props) {
  const { doc, onEdit, settings } = props;
  const { serialized, checked } = useValidation(doc);
  const [panel, setPanel] = useState<Panel>(props.startWithStructure ? 'structure' : 'tags');
  const [codeOpened, setCodeOpened] = useState(false);
  const [selected, setSelected] = useState<number>();
  const [picked, setPicked] = useState<Picking>();
  const [genre, setGenre] = useState<Genre | undefined>(() => genreInUse(doc));
  const [onlyOutline, setOnlyOutline] = useState(false);
  const [more, setMore] = useState(false);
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
    const unit = settings.structure && structuralUnit(inside, key) !== undefined;
    setPanel((p) => (p === 'code' ? p : unit ? 'structure' : 'tags'));
  };
  const finish = (next: XmlDocument, key: number) => {
    window.getSelection()?.removeAllRanges();
    onEdit(next);
    select(key, next);
  };
  const closeMenu = () => {
    setPicked(undefined);
    window.getSelection()?.removeAllRanges();
  };

  const show = (next: Panel) => {
    setPanel(next);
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
        <button type="button" onClick={() => setMore(true)}>
          더 보기
        </button>
        <button type="button" className="primary" onClick={() => props.onSave(serialized.text)}>
          저장
        </button>
      </header>

      <main className="page">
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
        ) : (
          <Reader
            doc={doc}
            selected={selected}
            picked={picked?.ranges ?? []}
            problems={new Set(errorKeys)}
            labels={settings.tagLabels}
            onSelect={select}
            onPick={(ranges, at) => {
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
        {panel === 'tags' && (
          <TagPanel doc={doc} selected={selected} onSelect={setSelected} onEdit={change} />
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
                if (next) onEdit(next);
                return next !== null;
              }}
            />
          </div>
        )}
      </aside>

      <StatusBar
        checked={checked}
        source={serialized.text}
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

      {picked?.menu === 'tags' && (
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
