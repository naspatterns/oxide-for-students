/** 태그를 붙이다가 묻는 것: 여러 문단에 걸쳤을 때와, 앞서 붙인 태그와 엇갈렸을 때. */
import { trimRange } from '../core/tei/tagging.ts';
import { fullText, unitText } from '../core/tei/units.ts';
import type { XmlElement } from '../core/xml/tree.ts';
import type { Picked } from './Reader.tsx';
import { short } from './shorten.ts';
import { TagText } from './TagText.tsx';

/** 여러 문단에 걸쳐 골랐을 때의 안내. */
export function ManyPicked({
  picked,
  onPick,
}: {
  picked: readonly Picked[];
  onPick: (ranges: readonly Picked[]) => void;
}) {
  if (picked.length < 2) return null;
  return (
    <div className="ask">
      <p>
        문단 {picked.length}개에 걸쳐 있습니다. 태그는 문단을 넘어가지 않으므로 문단마다 하나씩
        붙입니다.
      </p>
      <button type="button" onClick={() => onPick(picked.slice(0, 1))}>
        첫 문단에만 붙이기
      </button>
    </div>
  );
}

export function CrossingQuestion(props: {
  picked: Picked | undefined;
  unit: XmlElement | undefined;
  crossing: { other: XmlElement; start: number; end: number };
  onWiden: (start: number, end: number) => void;
  onReplace: () => void;
  onCancel: () => void;
}) {
  const { picked, unit, crossing } = props;
  if (!picked || !unit) return null;
  const value = unitText(unit);
  const wide = {
    start: Math.min(picked.start, crossing.start),
    end: Math.max(picked.end, crossing.end),
  };
  const narrow = trimRange(
    value,
    picked.start < crossing.start
      ? { start: picked.start, end: crossing.start }
      : { start: crossing.end, end: picked.end },
  );
  const name = `“${short(fullText(crossing.other))}”`;
  return (
    <div className="ask">
      <p>
        고른 구간이 앞서 붙인 <TagText element={crossing.other.name} /> {name}와(과) 일부만
        겹칩니다. 태그는 서로 품거나 떨어져 있어야 하니, 어떻게 할지 골라 주세요.
      </p>
      <button type="button" onClick={() => props.onWiden(wide.start, wide.end)}>
        넓혀서 모두 품기 <q>{short(value.slice(wide.start, wide.end))}</q>
      </button>
      {narrow.start < narrow.end && (
        <button type="button" onClick={() => props.onWiden(narrow.start, narrow.end)}>
          겹치지 않게 줄이기 <q>{short(value.slice(narrow.start, narrow.end))}</q>
        </button>
      )}
      <button type="button" onClick={props.onReplace}>
        앞서 붙인 태그를 떼고 붙이기
      </button>
      <button type="button" className="quiet" onClick={props.onCancel}>
        그만두기
      </button>
    </div>
  );
}
