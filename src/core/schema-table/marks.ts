/** 문서에 붙은 표시를 범주로 읽고, 범주로 붙이고 고친다. 화면, 알림, 동료 검토가 함께 쓴다. */
import { freeId, idsIn, nextNumbered } from '../structure/ids.ts';
import { nameOf } from '../structure/outline.ts';
import { divisionKind } from '../structure/kinds.ts';
import { structuralUnit } from '../structure/unit.ts';
import { isDivision } from '../structure/blocks.ts';
import { peopleOf } from '../structure/people.ts';
import {
  canLink,
  cleanValue,
  elementLabel,
  isInlineTag,
  isUnitElement,
  usesAna,
} from '../tei/elements.ts';
import { addTag, removeTag, type TagResult } from '../tei/tagging.ts';
import { isFootnote, plainText, textElement, unitsOf } from '../tei/units.ts';
import { isRest } from '../xml/blocks.ts';
import {
  descendants,
  findElement,
  getAttr,
  isElement,
  pathTo,
  updateElement,
  withAttr,
  withRoot,
  type XmlDocument,
  type XmlElement,
} from '../xml/tree.ts';
import {
  declaredValues,
  dropUnusedCategories,
  readAna,
  setAna,
  writeAna,
  type AnaValue,
} from './ana.ts';
import {
  isBarePointer,
  rowFor,
  typesOf,
  type AttributeKind,
  type Category,
  type Choice,
  type SchemaTable,
} from './table.ts';

export type Cert = 'high' | 'medium' | 'low';
/** 화면의 말 ↔ 파일의 값. */
export const CERTS: readonly { readonly value: Cert; readonly label: string }[] = [
  { value: 'high', label: '높음' },
  { value: 'medium', label: '보통' },
  { value: 'low', label: '낮음' },
];
export const certLabel = (cert: string | undefined): string | undefined =>
  CERTS.find((c) => c.value === cert)?.label ?? cert;

/** 범주 하나를 붙인 것. 발언 하나에 종류(값)와 겨냥(가리킴)을 적으면 표시가 둘이다. */
export interface Mark {
  readonly key: number;
  readonly element: string;
  readonly scope: 'span' | 'unit';
  readonly kind: AttributeKind;
  readonly type?: string;
  readonly subtype?: string;
  /** 가리킨 단위의 xml:id. */
  readonly target?: string;
  readonly cert?: string;
}

const present = <T extends object>(value: T): T =>
  Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined && v !== '')) as T;
const targetOf = (el: XmlElement): string | undefined =>
  getAttr(el, 'corresp')?.split(/\s+/).find(Boolean)?.replace(/^#/, '');

export function marksOn(el: XmlElement, declared: ReadonlyMap<string, AnaValue>): Mark[] {
  const cert = getAttr(el, 'cert');
  const target = targetOf(el);
  const base = { key: el.key, element: el.name };
  if (isUnitElement(el.name)) {
    const values = readAna(getAttr(el, 'ana'), declared);
    return [
      ...values.map((v) =>
        present<Mark>({ ...base, scope: 'unit', kind: 'values', ...v, cert } as Mark),
      ),
      ...(target
        ? [present<Mark>({ ...base, scope: 'unit', kind: 'pointer', target, cert } as Mark)]
        : []),
    ];
  }
  const value = usesAna(el.name)
    ? readAna(getAttr(el, 'ana'), declared)[0]
    : { type: getAttr(el, 'type'), subtype: getAttr(el, 'subtype') };
  const kind = target ? 'pointer' : 'values';
  return [present<Mark>({ ...base, scope: 'span', kind, ...value, target, cert } as Mark)];
}

/** 본문에 붙은 모든 표시(메모와 각주는 빼고). within을 주면 그 안의 것만. */
export function marksOf(doc: XmlDocument, within = textElement(doc)): Mark[] {
  if (!within) return [];
  const declared = declaredValues(doc);
  // 묶음 바로 아래의 quote(풀이의 대상이 되는 본문)는 구절의 태그가 아니라 구조다.
  const blocks = new Set(unitsOf(doc).flatMap((u) => (u.el.name === 'quote' ? u.el.key : [])));
  return [...descendants(within)].flatMap((el) => {
    if (el.name === 'note' || blocks.has(el.key) || isRest(el)) return [];
    return isInlineTag(el.name) || isUnitElement(el.name) ? marksOn(el, declared) : [];
  });
}

// ── 단위: 범주를 붙이거나 가리키는 대상 ──

/** 이 자리의 글이 속한 단위. 발언 안이면 발언, 조목이나 주석 단위 안이면 그것, 아니면 그 줄이다. */
export function unitAround(doc: XmlDocument, key: number): XmlElement | undefined {
  const path = pathTo(doc.root, key).filter((n) => isElement(n));
  const big = path.findLast(
    (el) =>
      el.name === 'sp' ||
      (isDivision(el) && ['saying', 'gloss'].includes(divisionKind(el)) && !isRest(el)),
  );
  const line = unitsOf(doc).findLast((u) => path.some((el) => el.key === u.el.key))?.el;
  return line && isFootnote(line) ? line : (big ?? line);
}

/** 단위에 붙는 범주(요소가 sp, div, p인 행)를 이 자리에 붙일 때 그 대상. 없으면 먼저 묶어야 한다. */
export const unitFor = (doc: XmlDocument, key: number, name: string): XmlElement | undefined =>
  pathTo(doc.root, key)
    .filter((n) => isElement(n))
    .findLast(
      (el) => el.name === name && (name !== 'div' || structuralUnit(doc, el.key)?.key === el.key),
    );

export interface UnitInfo {
  readonly key: number;
  readonly id: string | undefined;
  /** "발언 11 소크라테스" */
  readonly label: string;
  readonly excerpt: string;
}

export const unitLabel = (doc: XmlDocument, el: XmlElement): string => {
  const { label, detail } = nameOf(el, peopleOf(doc));
  return [label, getAttr(el, 'n'), el.name === 'sp' ? detail : ''].filter(Boolean).join(' ');
};

/** 글의 단위를 차례대로. 가리킬 단위를 고르는 목록과 검토할 대목을 고르는 목록에 쓴다. */
export function unitList(doc: XmlDocument): UnitInfo[] {
  const seen = new Set<number>();
  return unitsOf(doc).flatMap((line) => {
    const el = unitAround(doc, line.el.key);
    if (!el || seen.has(el.key) || el.name === 'head') return [];
    seen.add(el.key);
    const words = plainText(el).replace(/\s+/g, ' ').trim();
    return [{ key: el.key, id: getAttr(el, 'xml:id'), label: unitLabel(doc, el), excerpt: words }];
  });
}

/** 번호표 → 화면의 이름. 없어진 번호표이면 undefined. */
export function targetLabel(doc: XmlDocument, id: string | undefined): string | undefined {
  const text = textElement(doc);
  if (!id || !text) return undefined;
  const el = [...descendants(text)].find((x) => getAttr(x, 'xml:id') === id);
  return el && unitLabel(doc, el);
}

/** 가리킬 단위에 번호표가 없으면 붙인다. 있으면 그대로 쓴다. */
export function ensureId(doc: XmlDocument, key: number): { doc: XmlDocument; id: string } {
  const el = findElement(doc.root, key);
  const known = el && getAttr(el, 'xml:id');
  if (!el || known) return { doc, id: known ?? '' };
  const used = idsIn(doc.root);
  const n = getAttr(el, 'n');
  const id =
    n && /^[\p{L}\p{Nd}_.-]+$/u.test(n)
      ? freeId(used, `${el.name}${n}`)
      : nextNumbered(used, el.name);
  return {
    id,
    doc: withRoot(
      doc,
      updateElement(doc.root, key, (x) => withAttr(x, 'xml:id', id)),
    ),
  };
}

// ── 붙이기와 고치기 ──

export interface Setting {
  readonly element: string;
  readonly type: string | undefined;
  readonly subtype?: string | undefined;
  /** 가리킬 단위의 xml:id. */
  readonly target?: string | undefined;
  readonly cert?: string | undefined;
}
export interface SpanRequest extends Setting {
  readonly unitKey: number;
  readonly start: number;
  readonly end: number;
  readonly memo?: string;
}

/** 구절에 붙는 요소의 속성들. type을 쓸 수 없으면 ana로 적고 헤더에 이름을 더한다. */
function spanAttrs(doc: XmlDocument, s: Setting) {
  const type = cleanValue(s.type ?? '');
  const subtype = type ? cleanValue(s.subtype ?? '') : '';
  const ana = usesAna(s.element) && type !== '';
  const written = ana
    ? writeAna(doc, [{ type, ...(subtype ? { subtype } : {}) }])
    : { doc, ana: undefined };
  return {
    doc: written.doc,
    attrs: {
      type: ana ? undefined : type || undefined,
      subtype: ana ? undefined : subtype || undefined,
      ana: written.ana,
      corresp: s.target ? `#${s.target}` : undefined,
      cert: s.cert || undefined,
    },
  };
}

export function markSpan(start: XmlDocument, request: SpanRequest): TagResult {
  const { doc, attrs } = spanAttrs(start, request);
  const { element, unitKey, memo = '' } = request;
  return addTag(doc, {
    element,
    unitKey,
    start: request.start,
    end: request.end,
    memo,
    type: attrs.type ?? '',
    attrs,
  });
}

/** 구절에 붙인 표시의 범주를 바꾼다. 메모와 번호표는 그대로다. */
export function changeSpan(start: XmlDocument, key: number, setting: Setting): XmlDocument {
  const { doc, attrs } = spanAttrs(start, setting);
  const root = updateElement(doc.root, key, (el) =>
    Object.entries({
      ...attrs,
      // ref를 쓸 수 없는 요소로 바뀌면 전거와의 연결도 풀린다.
      ...(canLink(setting.element) ? {} : { ref: undefined }),
    }).reduce((x, [name, value]) => withAttr(x, name, value), {
      ...el,
      name: setting.element,
    }),
  );
  return dropUnusedCategories(withRoot(doc, root));
}

/** 단위에 붙은 값 가운데 old를 next로 바꾼다. old가 없으면 더하고, next가 없으면 뗀다. */
export function setUnitValue(
  doc: XmlDocument,
  key: number,
  old: string | undefined,
  next: AnaValue | undefined,
): XmlDocument {
  const el = findElement(doc.root, key);
  if (!el) return doc;
  const values = readAna(getAttr(el, 'ana'), declaredValues(doc));
  const at = values.findIndex((v) => v.type === old);
  const rest = values.filter((v) => v.type !== old && v.type !== next?.type);
  return setAna(
    doc,
    key,
    next ? rest.toSpliced(at < 0 ? rest.length : Math.min(at, rest.length), 0, next) : rest,
  );
}

/** 이 단위에 붙은, 이 행의 표시. */
export function unitMark(doc: XmlDocument, key: number, row: Category): Mark | undefined {
  const el = findElement(doc.root, key);
  return (
    el &&
    marksOn(el, declaredValues(doc)).find((m) =>
      isBarePointer(row)
        ? m.kind === 'pointer'
        : m.kind === 'values' && typesOf(row).includes(m.type),
    )
  );
}

/** 단위에 이 행의 범주를 붙이거나, 이미 붙은 것을 바꾼다. */
export function markUnit(
  doc: XmlDocument,
  key: number,
  { row, type, subtype }: Choice,
  target?: string,
): XmlDocument {
  if (isBarePointer(row)) return setAttribute(doc, key, 'corresp', target && `#${target}`);
  if (!type) return doc;
  return setUnitValue(doc, key, unitMark(doc, key, row)?.type, {
    type,
    ...(subtype ? { subtype } : {}),
  });
}

export const setAttribute = (
  doc: XmlDocument,
  key: number,
  name: 'corresp' | 'cert',
  value: string | undefined,
): XmlDocument =>
  withRoot(
    doc,
    updateElement(doc.root, key, (el) => withAttr(el, name, value || undefined)),
  );

export function removeMark(doc: XmlDocument, mark: Mark): XmlDocument {
  if (mark.scope === 'span') return dropUnusedCategories(removeTag(doc, mark.key));
  return mark.kind === 'pointer'
    ? setAttribute(doc, mark.key, 'corresp', undefined)
    : setUnitValue(doc, mark.key, mark.type, undefined);
}

// ── 표와 견주기 ──

export interface Stray {
  /** 같은 까닭의 표시를 모으는 이름. "그대로 두기"를 기억하는 데 쓴다. */
  readonly id: string;
  /** category: 표에 없는 범주 / subtype: 표에 없는 세부 분류 / target: 가리키던 단위가 없음 */
  readonly reason: 'category' | 'subtype' | 'target';
  readonly marks: readonly Mark[];
}

/** 문서에는 있고 표에는 없는 이름. TEI의 유효성과는 다른 일이다. */
export function straysOf(doc: XmlDocument, table: SchemaTable): Stray[] {
  const ids = idsIn(doc.root);
  const found = new Map<string, { reason: Stray['reason']; marks: Mark[] }>();
  const add = (reason: Stray['reason'], mark: Mark, ...rest: string[]) => {
    const id = [reason, mark.element, mark.kind, mark.type ?? '', ...rest].join('/');
    const entry = found.get(id) ?? { reason, marks: [] };
    entry.marks.push(mark);
    found.set(id, entry);
  };
  for (const mark of marksOf(doc)) {
    // 가리키는 범주를 값 목록으로 바꾼 것은 값이 표에 있으면 넘어간다.
    const row = rowFor(table, mark);
    if (!row) add('category', mark);
    else if (mark.subtype && !row.subtypes.includes(mark.subtype))
      add('subtype', mark, mark.subtype);
    if (row && mark.target && !ids.has(mark.target)) add('target', mark, mark.target);
  }
  return [...found].map(([id, s]) => ({ id, ...s }));
}

/** 모은 표시를 한꺼번에 다른 범주로 옮긴다. 메모, 확신의 정도, 가리킨 단위는 남는다. */
export function reassign(start: XmlDocument, marks: readonly Mark[], to: Choice): XmlDocument {
  return marks.reduce((doc, mark) => {
    const subtype =
      to.subtype ??
      (mark.subtype && to.row.subtypes.includes(mark.subtype) ? mark.subtype : undefined);
    if (mark.scope === 'span') {
      return changeSpan(doc, mark.key, {
        element: to.row.element,
        type: to.type,
        subtype,
        target: mark.target,
        cert: mark.cert,
      });
    }
    if (mark.kind === 'pointer' || !to.type) return doc;
    return setUnitValue(doc, mark.key, mark.type, {
      type: to.type,
      ...(subtype ? { subtype } : {}),
    });
  }, start);
}

/** 이 표시를 옮길 수 있는 범주들. 구절은 구절의 범주로, 단위는 같은 요소의 범주로. */
export const canMoveTo = (mark: Mark, choice: Choice): boolean =>
  mark.scope === 'span'
    ? !isUnitElement(choice.row.element)
    : mark.kind === 'values' && choice.row.element === mark.element && choice.type !== undefined;

/** 화면에서 표시를 부르는 이름: "받는방식·되물음", "→ 발언 11 소크라테스". */
export function markWords(doc: XmlDocument, mark: Mark): string {
  const name = [mark.type, mark.subtype].filter(Boolean).join('·');
  const target = mark.target
    ? `→ ${targetLabel(doc, mark.target) ?? `${mark.target}(이 글에 없는 단위)`}`
    : '';
  return [name || (mark.target ? '' : (elementLabel(mark.element) ?? mark.element)), target]
    .filter(Boolean)
    .join(' ');
}
