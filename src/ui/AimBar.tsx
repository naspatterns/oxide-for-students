import type { UnitInfo } from '../core/schema-table/marks.ts';
import { short } from './shorten.ts';

/** 가리킬 단위를 고르는 동안의 안내. 누르기 어려우면 목록에서 고를 수도 있다. */
export function AimBar(props: {
  readonly units: readonly UnitInfo[];
  readonly onPick: (key: number) => void;
  readonly onCancel: () => void;
}) {
  return (
    <aside className="aim-bar" role="status" data-keep-pick="">
      <b>가리킬 단위를 본문에서 누르세요.</b>
      <select
        aria-label="목록에서 가리킬 단위 고르기"
        value=""
        onChange={(e) => props.onPick(Number(e.target.value))}
      >
        <option value="">목록에서 고르기</option>
        {props.units.map((u) => (
          <option key={u.key} value={u.key}>
            {`${u.label} · ${short(u.excerpt)}`}
          </option>
        ))}
      </select>
      <button type="button" className="quiet" onClick={props.onCancel}>
        그만두기
      </button>
    </aside>
  );
}
