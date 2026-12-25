/** 짝의 꾸러미에 표시하는 화면. 짝의 스키마 표가 메뉴가 되고, 짝의 규칙서가 곁에 놓인다. */
import { useEffect, useMemo, useReducer, useState } from 'react';
import {
  makeResponse,
  openRequest,
  targetUnit,
  writeBundle,
  type Bundle,
} from '../core/review/bundle.ts';
import { readTable } from '../core/schema-table/csv.ts';
import { marksOf, unitList } from '../core/schema-table/marks.ts';
import { EMPTY_TABLE } from '../core/schema-table/table.ts';
import { parseXml } from '../core/xml/parse.ts';
import { serialize } from '../core/xml/serialize.ts';
import type { XmlDocument } from '../core/xml/tree.ts';
import { download, nameFrom } from '../platform/files.ts';
import { saveReviewing } from '../platform/storage.ts';
import { AimBar } from './AimBar.tsx';
import { reduce } from './history.ts';
import { Reader } from './Reader.tsx';
import { RulebookText } from './Rulebook.tsx';
import { SchemaMenu } from './SchemaMenu.tsx';
import { SchemaPanel } from './SchemaPanel.tsx';
import { useAim, type Picking } from './useAim.ts';

interface Props {
  readonly bundle: Bundle;
  /** 하다가 만 검토의 문서. */
  readonly draft: string | undefined;
  readonly nickname: string;
  readonly onNickname: (name: string) => void;
  readonly backLabel: string;
  readonly onBack: () => void;
  readonly onSay: (words: string) => void;
}

export function ReviewScreen({ bundle, ...props }: Props) {
  const [open, dispatch] = useReducer(reduce, null, () => {
    const doc = (props.draft && parseXml(props.draft)) || openRequest(bundle);
    return doc
      ? {
          id: bundle.id,
          doc,
          rounds: [],
          name: '',
          handle: undefined,
          past: [],
          future: [],
          saved: doc,
          converted: undefined,
        }
      : null;
  });
  return open && <Review bundle={bundle} open={open} dispatch={dispatch} {...props} />;
}

function Review({
  bundle,
  open,
  dispatch,
  ...props
}: Omit<Props, 'draft'> & {
  open: NonNullable<ReturnType<typeof reduce>>;
  dispatch: (action: Parameters<typeof reduce>[1]) => void;
}) {
  const { doc } = open;
  const table = useMemo(() => {
    const r = readTable(bundle.schemaTable ?? '');
    return r.ok ? r.table : EMPTY_TABLE;
  }, [bundle]);
  const target = targetUnit(bundle);
  const units = unitList(doc);
  const locked = new Set(units.filter((u) => u.id !== target?.id).map((u) => u.key));
  const here = units.find((u) => u.id === target?.id)?.key;
  const count = marksOf(doc).length;

  const [panel, setPanel] = useState<'tags' | 'rules'>('rules');
  const [selected, setSelected] = useState<number>();
  const [picked, setPicked] = useState<Picking>();
  const { aiming, aim, hit, cancel } = useAim(doc);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(
      () =>
        saveReviewing({
          id: bundle.id,
          request: writeBundle(bundle),
          xml: serialize(doc).text,
        }),
      300,
    );
    return () => window.clearTimeout(timer);
  }, [bundle, doc]);
  useEffect(() => {
    if (here !== undefined)
      document.querySelector(`[data-key="${here}"]`)?.scrollIntoView({ block: 'center' });
    // 처음 열었을 때 한 번만 맡은 대목으로 간다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const edit = (next: XmlDocument, said?: string) => {
    dispatch({ type: 'edit', doc: next });
    setSent(false);
    if (said) props.onSay(said);
  };
  const closeMenu = () => {
    setPicked(undefined);
    cancel();
    window.getSelection()?.removeAllRanges();
  };
  const back = () => {
    const response = makeResponse(bundle, doc, props.nickname.trim(), new Date().toISOString());
    const name = ['검토결과', bundle.document.title, target?.label ?? '', props.nickname]
      .map(nameFrom)
      .filter(Boolean)
      .join('_');
    download(`${name}.json`, writeBundle(response), 'application/json');
    setSent(true);
    props.onSay(`${name}.json을 내려받았습니다. 이 파일을 짝에게 돌려주세요.`);
  };

  return (
    <div className="editor reviewing">
      <header className="topbar" data-keep-pick="">
        <button type="button" className="quiet" onClick={props.onBack}>
          {props.backLabel}
        </button>
        <div className="doc-name">
          <b>
            {bundle.from ? `${bundle.from}의 부탁: ` : '짝의 부탁: '}
            {target?.label}
          </b>
          <small>
            {bundle.document.title} ·{' '}
            {bundle.guide ? '규칙서와 함께 왔습니다' : '규칙서 없이 왔습니다'} · 나의 문서와는 따로
            열렸습니다
          </small>
        </div>
        <button
          type="button"
          disabled={open.past.length === 0}
          onClick={() => dispatch({ type: 'undo' })}
        >
          되돌리기
        </button>
        <button
          type="button"
          disabled={open.future.length === 0}
          onClick={() => dispatch({ type: 'redo' })}
        >
          다시 하기
        </button>
        <input
          type="text"
          className="nickname"
          aria-label="내 이름이나 별명"
          placeholder="내 이름이나 별명"
          value={props.nickname}
          onChange={(e) => props.onNickname(e.target.value)}
        />
        <button type="button" className="primary" onClick={back}>
          검토 결과 내보내기
        </button>
      </header>
      <main className="page">
        {aiming && <AimBar units={unitList(doc)} onPick={hit} onCancel={cancel} />}
        {!aiming && (
          <p className="ask review-guide">
            {bundle.guide
              ? `규칙서(${bundle.guide.name})가 함께 왔습니다. 규칙서에 적힌 것만 보고 `
              : '이 꾸러미에는 규칙서가 없습니다. 오른쪽에 있는 범주의 정의만 보고 '}
            <b>{target?.label}</b>에 표시해 주세요. 흐린 단위는 읽기만 하는 앞뒤 맥락입니다.
          </p>
        )}
        <Reader
          doc={doc}
          selected={selected}
          picked={picked?.ranges ?? []}
          problems={new Set()}
          labels
          locked={locked}
          onAim={aiming ? hit : undefined}
          onSelect={(key) => {
            setPicked(undefined);
            setSelected(key);
            setPanel('tags');
          }}
          onPick={(ranges, at) => {
            setSelected(undefined);
            setPicked({ ranges, at });
          }}
        />
      </main>
      <aside className="side" data-keep-pick="">
        <nav role="tablist" aria-label="옆 칸">
          {(
            [
              ['rules', bundle.guide ? '짝의 규칙서' : '짝의 범주'],
              ['tags', '태그'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={panel === key}
              onClick={() => setPanel(key)}
            >
              {label}
            </button>
          ))}
        </nav>
        {panel === 'tags' ? (
          <SchemaPanel
            doc={doc}
            table={table}
            selected={selected}
            onSelect={setSelected}
            onEdit={edit}
            onSay={props.onSay}
            onAim={aim}
            decisions={false}
          />
        ) : (
          <section className="panel-body" aria-label={bundle.guide ? '짝의 규칙서' : '짝의 범주'}>
            <h3>짝의 범주</h3>
            <dl className="definitions">
              {table.rows.map((r) => (
                <div key={r.id}>
                  <dt>{r.name}</dt>
                  <dd>
                    {r.definition || '정의가 적혀 있지 않습니다.'}
                    {r.example && <small> 예: {r.example}</small>}
                  </dd>
                </div>
              ))}
            </dl>
            {bundle.guide ? (
              <RulebookText text={bundle.guide.text} />
            ) : (
              <p className="hint">규칙서는 함께 오지 않았습니다.</p>
            )}
          </section>
        )}
      </aside>
      <footer className="status">
        <div className="status-line" role="status">
          <span>
            <b>표시 {count}건</b>{' '}
            {sent
              ? '결과를 내려받았습니다. 고치면 다시 내보내 주세요.'
              : '다 표시했으면 “검토 결과 내보내기”를 누르세요.'}
          </span>
        </div>
      </footer>
      {picked && (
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
          onDone={(next, key) => {
            edit(next);
            closeMenu();
            setSelected(key);
            // 규칙서를 읽고 있었다면 그대로 둔다. 다음 구절도 규칙서를 보고 정한다.
          }}
          onStructure={undefined}
        />
      )}
    </div>
  );
}
