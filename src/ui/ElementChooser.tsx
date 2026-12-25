import { cleanValue, elementInfo, STARTER_ELEMENTS } from '../core/tei/elements.ts';
import type { TagSpec } from '../core/tei/tagging.ts';

interface ListProps {
  readonly value: string | undefined;
  readonly onChange: (element: string) => void;
  readonly name: string;
  /** note를 뺀다(이미 붙은 태그의 이름을 바꿀 때). */
  readonly withoutNote?: boolean;
}

/** 일곱 요소와 한 줄 설명. */
export function ElementList({ value, onChange, name, withoutNote }: ListProps) {
  return (
    <div className="element-list" role="radiogroup" aria-label="요소">
      {STARTER_ELEMENTS.filter((e) => !withoutNote || e.name !== 'note').map((e) => (
        <label key={e.name} className={value === e.name ? 'element-option on' : 'element-option'}>
          <input
            type="radio"
            name={name}
            value={e.name}
            checked={value === e.name}
            onChange={() => onChange(e.name)}
          />
          <span className="element-label">
            <b>{e.label}</b> <code>{e.name}</code>
          </span>
          <small>{e.description}</small>
        </label>
      ))}
    </div>
  );
}

interface TypeProps {
  readonly spec: TagSpec;
  readonly onChange: (type: string) => void;
  /** 이미 쓴 값들. */
  readonly known: readonly string[];
  readonly id: string;
  readonly onEnter?: () => void;
}

/** type 값 칸. 빈칸은 붙여 적는다는 것을 그 자리에서 보여 준다. */
export function TypeField({ spec, onChange, known, id, onEnter }: TypeProps) {
  const value = spec.type ?? '';
  const cleaned = cleanValue(value);
  return (
    <div className="field">
      <label htmlFor={id}>
        속성 <code>type</code>의 값
      </label>
      <input
        id={id}
        type="text"
        list={`${id}-known`}
        value={value}
        autoComplete="off"
        placeholder={elementInfo(spec.element)?.typeHint}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.nativeEvent.isComposing) onEnter?.();
        }}
      />
      <datalist id={`${id}-known`}>
        {known.map((k) => (
          <option key={k} value={k} />
        ))}
      </datalist>
      {cleaned !== value.trim() && (
        <p className="hint">
          값에는 빈칸을 쓸 수 없어 <b>{cleaned}</b>(으)로 붙여 적습니다.
        </p>
      )}
    </div>
  );
}
