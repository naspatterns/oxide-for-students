/** 대응표의 한 칸: 요소(또는 옮기지 않음)와 type 값. */
import { STARTER_ELEMENTS } from '../core/tei/elements.ts';
import type { Choice } from '../core/mapping/mapping.ts';
import { TypeField } from './ElementChooser.tsx';

interface Props {
  readonly id: string;
  readonly label: string;
  readonly choice: Choice | undefined;
  readonly known: readonly string[];
  readonly onChange: (choice: Choice) => void;
  /** 비워 둔 때의 말. */
  readonly empty?: string;
}

export function ChoicePicker({
  id,
  label,
  choice,
  known,
  onChange,
  empty = '요소를 고르세요',
}: Props) {
  const spec = choice === 'skip' ? undefined : choice;
  return (
    <div className="choice-picker">
      <select
        id={id}
        aria-label={label}
        value={choice === 'skip' ? 'skip' : (spec?.element ?? '')}
        onChange={(e) =>
          onChange(
            e.target.value === 'skip'
              ? 'skip'
              : { element: e.target.value, ...(spec?.type ? { type: spec.type } : {}) },
          )
        }
      >
        <option value="" disabled>
          {empty}
        </option>
        {STARTER_ELEMENTS.map((e) => (
          <option key={e.name} value={e.name}>
            {e.name} — {e.label}
          </option>
        ))}
        <option value="skip">옮기지 않음</option>
      </select>
      {spec && spec.element !== 'note' && (
        <TypeField
          id={`${id}-type`}
          spec={spec}
          known={known}
          onChange={(type) => onChange({ element: spec.element, type })}
        />
      )}
    </div>
  );
}
