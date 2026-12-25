/** [화면 10-3] 집계: 구획과 범주의 표. 12주차에는 대상별 횟수가 더해진다. */
import { useState, type ReactNode } from 'react';
import { tally, tableLine, type MarkRecord } from '../core/records/records.ts';
import type { SchemaTable } from '../core/schema-table/table.ts';
import type { Section } from '../core/sections/sections.ts';
import { copyText } from '../platform/files.ts';

interface Props {
  readonly records: readonly MarkRecord[];
  readonly table: SchemaTable;
  readonly sections: readonly Section[];
  readonly onBack: () => void;
  readonly onSay: (words: string) => void;
  /** 대상별 횟수. 전거 표를 켰을 때만 있다. */
  readonly targets?: (skipLow: boolean) => ReactNode;
}

export function PageHead({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <header className="work-head">
      <h2>{title}</h2>
      <button type="button" onClick={onBack}>
        본문 다시 보기
      </button>
    </header>
  );
}

export function TallyPage({ records, table, sections, ...props }: Props) {
  const [skipLow, setSkipLow] = useState(false);
  const t = tally(records, table, sections, skipLow);
  const low = records.filter((r) => r.mark.cert === 'low').length;
  const copy = () =>
    void copyText(
      [
        tableLine(['구획', ...t.categories, '합']),
        tableLine(['---', ...t.categories.map(() => '---'), '---']),
        ...t.rows.map((r) => tableLine([r.section, ...r.counts.map(String), String(r.total)])),
        tableLine(['합', ...t.totals.map(String), String(t.total)]),
      ].join('\n'),
    ).then((ok) => props.onSay(ok ? '집계를 복사했습니다.' : '복사하지 못했습니다.'));
  return (
    <section className="work-page" aria-label="집계">
      <PageHead title="집계" onBack={props.onBack} />
      <p>
        <b className="big-number">{t.total}</b>건의 표시
      </p>
      <label className="check">
        <input type="checkbox" checked={skipLow} onChange={(e) => setSkipLow(e.target.checked)} />
        cert 낮음 빼고 세기 ({low}건)
      </label>
      <div className="wide-table">
        <table aria-label="구획과 범주의 표">
          <thead>
            <tr>
              <th>구획</th>
              {t.categories.map((c) => (
                <th key={c}>{c}</th>
              ))}
              <th>합</th>
            </tr>
          </thead>
          <tbody>
            {t.rows.map((r) => (
              <tr key={r.section}>
                <th scope="row">{r.section}</th>
                {r.counts.map((n, i) => (
                  <td key={t.categories[i]} className={n === 0 ? 'zero' : ''}>
                    {n}
                  </td>
                ))}
                <td>
                  <b>{r.total}</b>
                </td>
              </tr>
            ))}
          </tbody>
          {t.rows.length > 1 && (
            <tfoot>
              <tr>
                <th scope="row">합</th>
                {t.totals.map((n, i) => (
                  <td key={t.categories[i]}>{n}</td>
                ))}
                <td>
                  <b>{t.total}</b>
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      <button type="button" onClick={copy}>
        표 복사
      </button>
      {sections.length === 0 && (
        <p className="hint">옆 칸 “구획”에서 글을 나누면 구획마다의 건수가 나옵니다.</p>
      )}
      {props.targets?.(skipLow)}
    </section>
  );
}
