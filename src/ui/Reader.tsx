/** 읽고 고르는 면. 태그는 민트색 실선으로 보이고, 꺾쇠는 보이지 않는다. */
import { useEffect, useRef, type ReactNode } from 'react';
import { elementLabel, isInlineTag } from '../core/tei/elements.ts';
import type { Range } from '../core/tei/tagging.ts';
import { fullText, plainText, unitsOf, type Unit } from '../core/tei/units.ts';
import { getAttr, isElement, type XmlDocument, type XmlElement } from '../core/xml/tree.ts';

export interface Picked extends Range {
  readonly unitKey: number;
}
interface Props {
  readonly doc: XmlDocument;
  readonly selected: number | undefined;
  readonly picked: readonly Picked[];
  readonly problems: ReadonlySet<number>;
  readonly labels: boolean;
  readonly onSelect: (key: number | undefined) => void;
  readonly onPick: (ranges: readonly Picked[], at: DOMRect) => void;
}

const UNIT_CLASS: Readonly<Record<string, string>> = { head: 'unit head', p: 'unit' };

/** 경계의 자리를 본문의 순번으로 바꾼다. 메모 단추([data-skip])의 글자는 세지 않는다. */
function lengthBefore(unit: Element, container: Node, offset: number): number {
  const range = document.createRange();
  range.selectNodeContents(unit);
  range.setEnd(container, offset);
  const part = range.cloneContents();
  for (const skip of part.querySelectorAll('[data-skip]')) skip.remove();
  return part.textContent?.length ?? 0;
}

function readSelection(root: HTMLElement): { ranges: Picked[]; rect: DOMRect } | null {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) return null;
  const range = selection.getRangeAt(0);
  const ranges: Picked[] = [];
  for (const unit of root.querySelectorAll<HTMLElement>('[data-unit]')) {
    if (!range.intersectsNode(unit)) continue;
    const start = unit.contains(range.startContainer)
      ? lengthBefore(unit, range.startContainer, range.startOffset)
      : 0;
    const end = unit.contains(range.endContainer)
      ? lengthBefore(unit, range.endContainer, range.endOffset)
      : lengthBefore(unit, unit, unit.childNodes.length);
    if (end > start) ranges.push({ unitKey: Number(unit.dataset.unit), start, end });
  }
  const rects = range.getClientRects();
  const rect = rects[rects.length - 1] ?? range.getBoundingClientRect();
  return ranges.length > 0 ? { ranges, rect } : null;
}

export function Reader(props: Props) {
  const { doc, selected, onPick } = props;
  const ref = useRef<HTMLDivElement>(null);
  const pick = useRef(onPick);
  useEffect(() => {
    pick.current = onPick;
  }, [onPick]);

  useEffect(() => {
    const later = (event: Event) => {
      // 메뉴나 옆 칸에서 일어난 일은 본문의 선택이 아니다. 누른 단추가 곧 사라질 수도 있어 바로 확인한다.
      if (event.target instanceof Element && event.target.closest('[data-keep-pick]')) return;
      // 선택은 이 일이 끝난 다음에 정해지므로 조금 뒤에 읽는다.
      window.setTimeout(() => {
        const found = ref.current && readSelection(ref.current);
        if (found) pick.current(found.ranges, found.rect);
      }, 0);
    };
    document.addEventListener('pointerup', later);
    document.addEventListener('keyup', later);
    return () => {
      document.removeEventListener('pointerup', later);
      document.removeEventListener('keyup', later);
    };
  }, []);

  useEffect(() => {
    if (selected === undefined) return;
    ref.current?.querySelector(`[data-key="${selected}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [selected]);

  return (
    <div ref={ref} className={props.labels ? 'reader' : 'reader no-labels'}>
      {unitsOf(doc).map((unit) => (
        <UnitView key={unit.el.key} unit={unit} {...props} />
      ))}
    </div>
  );
}

function UnitView({ unit, ...props }: Props & { unit: Unit }) {
  const { el, n } = unit;
  const loose = isInlineTag(el.name);
  const known = UNIT_CLASS[el.name];
  const name = elementLabel(el.name) ?? '';
  const classes = [
    known ?? 'unit other',
    loose ? 'loose' : '',
    props.problems.has(el.key) ? 'problem' : '',
    props.selected === el.key ? 'selected' : '',
  ];
  return (
    <div className={classes.join(' ')} data-key={el.key}>
      <span className="unit-n" aria-hidden="true">
        {n}
      </span>
      {(loose || !known) && (
        <button type="button" className="unit-name" onClick={() => props.onSelect(el.key)}>
          {loose ? `문단 밖에 놓인 ${name}` : name} <code>{el.name}</code>
        </button>
      )}
      <div className="unit-text" data-unit={el.key}>
        <Inline el={el} base={0} unitKey={el.key} {...props} />
      </div>
    </div>
  );
}

type InlineProps = Props & { el: XmlElement; base: number; unitKey: number };

function Inline({ el, base, ...props }: InlineProps) {
  const picked = props.picked.find((p) => p.unitKey === props.unitKey);
  const out: ReactNode[] = [];
  let at = base;
  for (const child of el.children) {
    if (child.kind === 'text') {
      out.push(...withMark(child.text, at, picked, child.key));
    } else if (child.kind === 'element') {
      const View = child.name === 'note' ? Memo : Tag;
      out.push(<View key={child.key} el={child} base={at} {...props} />);
    }
    at += plainText(child).length;
  }
  return <>{out}</>;
}

/** 지금 고른 구간을 띠로 보인다(메뉴의 칸을 누르면 브라우저의 선택은 사라지므로). */
function withMark(value: string, at: number, picked: Picked | undefined, key: number): ReactNode[] {
  const a = Math.max((picked?.start ?? 0) - at, 0);
  const b = Math.min((picked?.end ?? 0) - at, value.length);
  if (!picked || a >= b) return [value];
  return [
    value.slice(0, a),
    <mark key={`m${key}`} className="picked">
      {value.slice(a, b)}
    </mark>,
    value.slice(b),
  ];
}

function Tag({ el, base, ...props }: InlineProps) {
  const type = getAttr(el, 'type');
  const label = type ?? elementLabel(el.name) ?? el.name;
  const classes = [
    'tag',
    props.selected === el.key ? 'selected' : '',
    props.problems.has(el.key) ? 'problem' : '',
  ];
  return (
    <span
      className={classes.join(' ')}
      data-key={el.key}
      data-element={el.name}
      data-label={label}
      title={`${elementLabel(el.name) ?? ''} <${el.name}>`}
      onClick={(e) => {
        e.stopPropagation();
        if (window.getSelection()?.isCollapsed !== false) props.onSelect(el.key);
      }}
    >
      <Inline el={el} base={base} {...props} />
    </span>
  );
}

function Memo({ el, ...props }: InlineProps) {
  const words = fullText(el);
  const target = getAttr(el, 'target');
  const find = (): number => {
    const hit = [...unitsOf(props.doc)].flatMap((u) => [...walk(u.el)]);
    return hit.find((x) => target && `#${getAttr(x, 'xml:id')}` === target)?.key ?? el.key;
  };
  return (
    <button
      type="button"
      className="memo"
      data-skip=""
      data-key={el.key}
      title={words}
      aria-label={`메모: ${words}`}
      onClick={(e) => {
        e.stopPropagation();
        props.onSelect(find());
      }}
    />
  );
}

function* walk(el: XmlElement): Generator<XmlElement> {
  yield el;
  for (const c of el.children) if (isElement(c)) yield* walk(c);
}
