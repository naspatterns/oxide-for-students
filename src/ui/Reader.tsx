/** 읽고 고르는 면. 태그는 민트색 실선으로 보이고, 꺾쇠는 보이지 않는다. */
import { useEffect, useRef, type ReactNode } from 'react';
import { elementLabel, isInlineTag } from '../core/tei/elements.ts';
import type { Range } from '../core/tei/tagging.ts';
import {
  fullText,
  isFootnote,
  plainText,
  textElement,
  unitsOf,
  type Unit,
} from '../core/tei/units.ts';
import { nameOf } from '../core/structure/outline.ts';
import { peopleOf, type Person } from '../core/structure/people.ts';
import { structuralUnit } from '../core/structure/unit.ts';
import { isBlockContainer } from '../core/xml/blocks.ts';
import { declaredValues, type AnaValue } from '../core/schema-table/ana.ts';
import { marksOn, markWords } from '../core/schema-table/marks.ts';
import {
  findElement,
  getAttr,
  isElement,
  type XmlDocument,
  type XmlElement,
} from '../core/xml/tree.ts';
import { toneKey } from './tones.ts';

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
  /** 가리킬 단위를 고르는 중이다. 무엇을 눌러도 그 자리의 번호를 알려 준다. */
  readonly onAim?: ((key: number) => void) | undefined;
  /** 읽기만 하는 단위들(동료 검토의 앞뒤 맥락). */
  readonly locked?: ReadonlySet<number>;
  /** 이 단위만 보인다(비교 화면). */
  readonly only?: number;
  /** 비교 화면의 빛깔. 이름은 toneKey로 짓는다. */
  readonly tones?: ReadonlyMap<string, string>;
}
interface Shown extends Props {
  readonly people: readonly Person[];
  readonly declared: ReadonlyMap<string, AnaValue>;
  /** 맥락 안이다. 고를 수 없다. */
  readonly still?: boolean;
}

const UNIT_CLASS: Readonly<Record<string, string>> = {
  head: 'unit head',
  p: 'unit',
  speaker: 'unit speaker',
};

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
  const { doc, selected, onPick, onAim, only } = props;
  const ref = useRef<HTMLDivElement>(null);
  const pick = useRef(onPick);
  useEffect(() => {
    pick.current = onAim ? () => undefined : onPick;
  }, [onPick, onAim]);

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

  const text = textElement(doc);
  const one = text && only !== undefined ? findElement(text, only) : undefined;
  return (
    <div
      ref={ref}
      className={`reader${props.labels ? '' : ' no-labels'}${onAim ? ' aiming' : ''}`}
      onClickCapture={(e) => {
        if (!onAim) return;
        e.stopPropagation();
        const at = e.target instanceof Element && e.target.closest<HTMLElement>('[data-key]');
        if (at) onAim(Number(at.dataset.key));
      }}
    >
      <Blocks
        parent={text && one ? { ...text, children: [one] } : text}
        people={peopleOf(doc)}
        declared={declaredValues(doc)}
        {...props}
      />
    </div>
  );
}

/** 단위는 이름표를 단 테두리로 묶어 보인다. 글 전체와 임시 묶음은 드러내지 않는다. */
function Blocks({
  parent,
  number,
  ...props
}: Shown & { parent: XmlElement | undefined; number?: string }): ReactNode {
  return parent?.children.map((el) => {
    if (!isElement(el)) return null;
    if (!props.still && props.locked?.has(el.key)) {
      return (
        <div key={el.key} className="context">
          <Blocks parent={{ ...parent, children: [el] }} {...props} still />
        </div>
      );
    }
    if (!isBlockContainer(el) || el.children.length === 0) {
      const notes = [...walk(el)].filter((x) => x !== el && isFootnote(x));
      return [el, ...notes].map((x) => (
        <UnitView
          key={x.key}
          // 묶음의 이름표에 이미 적힌 번호는 되풀이하지 않는다.
          unit={{ el: x, n: getAttr(x, 'n') === number ? undefined : getAttr(x, 'n'), text: '' }}
          {...props}
        />
      ));
    }
    if (!structuralUnit(props.doc, el.key)) {
      return <Blocks key={el.key} parent={el} {...props} {...(number ? { number } : {})} />;
    }
    const { label, detail } = nameOf(el, props.people);
    const n = getAttr(el, 'n');
    const on = props.selected === el.key ? ' selected' : '';
    const wrong = props.problems.has(el.key) ? ' problem' : '';
    return (
      <section key={el.key} className={`group${on}${wrong}`} data-key={el.key}>
        <button
          type="button"
          className="group-name"
          onClick={() => {
            if (!props.still) props.onSelect(el.key);
          }}
        >
          {label} {n} {el.name === 'sp' && detail && <b>{detail}</b>}
          <Chips el={el} {...props} />
        </button>
        <Blocks parent={el} {...props} {...(n ? { number: n } : {})} />
      </section>
    );
  });
}

/** 단위 전체에 붙은 범주. */
function Chips({ el, ...props }: Shown & { el: XmlElement }) {
  const marks = marksOn(el, props.declared);
  if (marks.length === 0 || marks[0]?.scope !== 'unit') return null;
  return (
    <>
      {marks.map((m) => (
        <span
          key={`${m.kind}/${m.type ?? ''}`}
          className={`chip ${props.tones?.get(toneKey(m)) ?? ''}`}
        >
          {markWords(props.doc, m)}
        </span>
      ))}
      {marks[0].cert === 'low' && <span className="chip unsure">확신 낮음</span>}
    </>
  );
}

function UnitView({ unit, ...props }: Shown & { unit: Unit }) {
  const { el, n } = unit;
  const footnote = isFootnote(el);
  const loose = isInlineTag(el.name) && el.name !== 'quote' && !footnote;
  const known = UNIT_CLASS[el.name];
  const name = nameOf(el, []).label;
  const classes = [
    known ?? 'unit other',
    loose ? 'loose' : '',
    footnote ? 'footnote' : '',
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
      {el.name === 'p' && (getAttr(el, 'ana') ?? getAttr(el, 'corresp')) !== undefined && (
        <button type="button" className="unit-name" onClick={() => props.onSelect(el.key)}>
          <Chips el={el} {...props} />
        </button>
      )}
      <div className="unit-text" data-unit={props.still ? undefined : el.key}>
        <Inline el={el} base={0} unitKey={el.key} {...props} />
      </div>
    </div>
  );
}

type InlineProps = Shown & { el: XmlElement; base: number; unitKey: number };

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
  const [mark] = marksOn(el, props.declared);
  const unsure = mark?.cert === 'low' ? ' ?' : '';
  const label = (mark ? markWords(props.doc, mark) : el.name) + unsure;
  const classes = [
    'tag',
    props.selected === el.key ? 'selected' : '',
    props.problems.has(el.key) ? 'problem' : '',
    (mark && props.tones?.get(toneKey(mark))) ?? '',
  ];
  return (
    <span
      className={classes.join(' ')}
      data-key={el.key}
      data-element={el.name}
      data-label={label}
      title={`${elementLabel(el.name) ?? ''} <${el.name}>${unsure && ' · 확신 낮음'}`}
      onClick={(e) => {
        e.stopPropagation();
        if (!props.still && window.getSelection()?.isCollapsed !== false) props.onSelect(el.key);
      }}
    >
      <Inline el={el} base={base} {...props} />
    </span>
  );
}

function Memo({ el, ...props }: InlineProps) {
  const words = fullText(el);
  const footnote = isFootnote(el);
  const target = getAttr(el, 'target');
  const find = (): number => {
    const hit = [...unitsOf(props.doc)].flatMap((u) => [...walk(u.el)]);
    return hit.find((x) => target && `#${getAttr(x, 'xml:id')}` === target)?.key ?? el.key;
  };
  return (
    <button
      type="button"
      className={footnote ? 'memo footnote-mark' : 'memo'}
      data-skip=""
      data-key={el.key}
      title={words}
      aria-label={`${footnote ? '각주' : '메모'}: ${words}`}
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
