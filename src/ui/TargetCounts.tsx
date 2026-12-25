/** 집계의 대상별 횟수. */
import { useState } from 'react';
import type { Entry } from '../core/authority/authority.ts';
import { countTargets, unlinked } from '../core/authority/links.ts';
import { tableLine, type MarkRecord } from '../core/records/records.ts';
import { copyText } from '../platform/files.ts';

interface Props {
  readonly records: readonly MarkRecord[];
  readonly entries: readonly Entry[];
  readonly skipLow: boolean;
  readonly onSay: (words: string) => void;
}
export function TargetCounts({ records, entries, skipLow, onSay }: Props) {
  const [category, setCategory] = useState('');
  const linked = records.filter((r) => r.targets.length > 0);
  const categories = [...new Set(linked.map((r) => r.category))];
  const used = category ? records.filter((r) => r.category === category) : records;
  const rows = countTargets(used, entries, skipLow)
    .filter((t) => category === '' || used.some((r) => r.targets.includes(t.id)))
    .sort((a, b) => b.count - a.count);
  const several = used.filter(
    (r) => r.targets.length > 1 && !(skipLow && r.mark.cert === 'low'),
  ).length;
  const left = unlinked(used).length;
  const copy = () =>
    void copyText(
      [
        tableLine(['식별자', '대표 이름', '종류', '횟수']),
        tableLine(['---', '---', '---', '---']),
        ...rows.map((t) =>
          tableLine([t.id, t.entry?.name ?? '', t.entry?.kind ?? '', String(t.count)]),
        ),
      ].join('\n'),
    ).then((ok) => onSay(ok ? '대상별 횟수를 복사했습니다.' : '복사하지 못했습니다.'));
  return (
    <section aria-label="대상별 횟수">
      <h3>대상별 횟수</h3>
      {rows.length === 0 ? (
        <p className="hint">“전거” 칸에서 항목을 만들고 연결하면 대상마다의 횟수가 나옵니다.</p>
      ) : (
        <>
          {categories.length > 1 && (
            <div className="field">
              <label htmlFor="target-category">셀 범주</label>
              <select
                id="target-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">모든 범주</option>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
          )}
          <div className="wide-table">
            <table aria-label="대상별 횟수의 표">
              <thead>
                <tr>
                  <th>식별자</th>
                  <th>대표 이름</th>
                  <th>종류</th>
                  <th>횟수</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((t) => (
                  <tr key={t.id}>
                    <th scope="row">{t.id}</th>
                    <td>{t.entry?.name ?? '전거 표에 없는 식별자'}</td>
                    <td>{t.entry?.kind}</td>
                    <td className={t.count === 0 ? 'zero' : ''}>{t.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="hint">
            {several > 0 &&
              `여러 대상을 함께 가리키는 표시 ${several}건은 각 대상에 한 번씩 세었습니다. `}
            {left > 0 && `연결되지 않은 표시 ${left}건은 여기에 들지 않습니다.`}
          </p>
          <button type="button" onClick={copy}>
            대상별 표 복사
          </button>
        </>
      )}
    </section>
  );
}
