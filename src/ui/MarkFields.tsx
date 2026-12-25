/** 표시 한 건의 칸들: 세부 분류, 가리킬 단위, 확신의 정도. */
import { CERTS } from '../core/schema-table/marks.ts';

interface PillsProps {
  readonly name: string;
  readonly legend: string;
  readonly options: readonly { readonly value: string; readonly label: string }[];
  readonly value: string;
  /** 비워 둘 수 있을 때, 비운 것을 부르는 말. */
  readonly none?: string;
  readonly onChange: (value: string) => void;
}
export function Pills({ name, legend, options, value, none, onChange }: PillsProps) {
  const all = none === undefined ? options : [{ value: '', label: none }, ...options];
  return (
    <fieldset className="pills">
      <legend>{legend}</legend>
      {all.map((o) => (
        <label key={o.value} className={value === o.value ? 'on' : ''}>
          <input
            type="radio"
            name={name}
            checked={value === o.value}
            onChange={() => onChange(o.value)}
          />
          {o.label}
        </label>
      ))}
    </fieldset>
  );
}

export const SubtypeField = (props: {
  readonly name: string;
  readonly subtypes: readonly string[];
  readonly value: string;
  readonly onChange: (value: string) => void;
}) =>
  props.subtypes.length > 0 && (
    <Pills
      name={props.name}
      legend="세부 분류"
      none="정하지 않음"
      options={props.subtypes.map((s) => ({ value: s, label: s }))}
      value={props.value}
      onChange={props.onChange}
    />
  );

export const CertField = (props: {
  readonly name: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
}) => (
  <Pills
    name={props.name}
    legend="확신의 정도"
    none="적지 않음"
    options={CERTS}
    value={props.value}
    onChange={props.onChange}
  />
);

export const TargetField = (props: {
  /** 고른 단위의 이름. */
  readonly target: string | undefined;
  readonly onAim: () => void;
}) => (
  <div className="field target">
    <span className="field-name">가리키는 단위</span>
    {props.target ? <b>→ {props.target}</b> : <span className="hint">아직 고르지 않았습니다</span>}
    <button type="button" onClick={props.onAim}>
      {props.target ? '다시 고르기' : '본문에서 눌러 고르기'}
    </button>
  </div>
);
