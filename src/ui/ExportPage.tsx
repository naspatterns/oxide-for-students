/** 데이터 꺼내기: TEI에서 표를 꺼낸다. 표를 고쳐 TEI로 되돌리는 길은 없다. */
import { useState } from 'react';
import { relations, unlinked, type RelationUnit } from '../core/authority/links.ts';
import {
  authorityCsv,
  dataJson,
  FILES,
  MARK_COLUMNS,
  markRows,
  marksCsv,
  relationsCsv,
  type Source,
} from '../core/export/export.ts';
import { PageHead } from './TallyPage.tsx';

export interface DataFile {
  readonly name: string;
  readonly text: string;
  readonly type: string;
}
interface Props {
  readonly source: Source;
  readonly onData: (files: readonly DataFile[]) => void;
  readonly onBack: () => void;
}
const SHOWN = 8;

export function ExportPage({ source, onData, onBack }: Props) {
  const [unit, setUnit] = useState<RelationUnit>('문단');
  const [bom, setBom] = useState(true);
  const { records, entries, sections } = source;
  const rows = markRows(source);
  const pairs = (u: RelationUnit) => relations(records, entries, sections, u).length;
  const left = unlinked(records).length;
  const tables = () => {
    const csv = (name: string, text: string) => ({ name, text, type: 'text/csv' });
    onData([
      csv(FILES.marks, marksCsv(source, bom)),
      csv(FILES.authority, authorityCsv(source, bom)),
      csv(FILES.relations, relationsCsv(source, unit, bom)),
    ]);
  };
  return (
    <section className="work-page" aria-label="데이터 꺼내기">
      <PageHead title="데이터 꺼내기" onBack={onBack} />
      <p>
        표시 <b className="big-number">{rows.length}</b>건이 표의 {rows.length}행이 됩니다. 집계의
        합과 같은 수입니다.
      </p>
      <ul className="export-files">
        <li>
          <b>{FILES.marks}</b> 한 행에 표시 한 건
        </li>
        <li>
          <b>{FILES.authority}</b> 전거 표의 항목 {entries.length}개
          {left > 0 && `. 아직 연결되지 않은 표시가 ${left}건 있습니다`}
        </li>
        <li>
          <b>{FILES.relations}</b> 함께 나타난 대상 {pairs(unit)}쌍
        </li>
      </ul>
      <fieldset className="units">
        <legend>관계표에서 무엇을 “함께”로 볼까요?</legend>
        {(['문단', '구획'] as const).map((u) => (
          <label key={u} className="check">
            <input type="radio" name="unit" checked={unit === u} onChange={() => setUnit(u)} />
            같은 {u}에 나타남 ({pairs(u)}쌍)
          </label>
        ))}
        {sections.length === 0 && (
          <small>구획을 나누지 않은 글은 글 전체를 한 구획으로 봅니다.</small>
        )}
      </fieldset>
      <label className="check">
        <input type="checkbox" checked={bom} onChange={(e) => setBom(e.target.checked)} />
        엑셀에서 열기에 맞춤 (한글이 깨지지 않게 파일 앞에 표지를 붙입니다)
      </label>
      <div className="names-tools">
        <button
          type="button"
          className="primary"
          disabled={rows.length === 0 && entries.length === 0}
          onClick={tables}
        >
          표 세 개 꺼내기
        </button>
        <button
          type="button"
          onClick={() =>
            onData([{ name: FILES.json, text: dataJson(source), type: 'application/json' }])
          }
        >
          JSON 하나로 꺼내기
        </button>
      </div>
      <p className="hint">
        고칠 것이 보이면 표가 아니라 본문에서 고치고 다시 꺼내세요. 같은 글에서는 언제나 같은 표가
        나옵니다.
      </p>
      {rows.length > 0 && (
        <div className="wide-table">
          <table aria-label="표시목록 미리 보기" className="preview">
            <thead>
              <tr>
                {MARK_COLUMNS.map((c) => (
                  <th key={c}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, SHOWN).map((r) => (
                <tr key={r[0]}>
                  {r.map((v, i) => (
                    <td key={MARK_COLUMNS[i]}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length > SHOWN && <p className="hint">나머지 {rows.length - SHOWN}행은 파일에.</p>}
        </div>
      )}
    </section>
  );
}
