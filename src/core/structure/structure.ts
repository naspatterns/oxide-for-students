/** 구조 단위를 만들고, 바꾸고, 합치고, 푼다. 어느 걸음에서나 문서는 유효하고 본문의 글자는 그대로다. */
import type { Range } from '../tei/tagging.ts';
import { isFootnote, plainText, unitsOf, unitText } from '../tei/units.ts';
import {
  element,
  findElement,
  getAttr,
  isElement,
  replaceNode,
  updateElement,
  withAttr,
  withChildren,
  withRoot,
  type XmlDocument,
  type XmlElement,
  type XmlNode,
} from '../xml/tree.ts';
import {
  boxesOf,
  editBox,
  explode,
  flat,
  holderOf,
  isDivision,
  isWhole,
  joinText,
  rename,
  settle,
} from './blocks.ts';
import { freeId, idsIn, nextNumbered, redirect, splitNumbers, toId } from './ids.ts';
import { divisionKind, SAYING_TYPE, type UnitKind } from './kinds.ts';
import { dropUnusedPerson, personOf, setSpeaker } from './people.ts';
import { findSpeaker } from './speaker.ts';
import { crossingAt, cut, type Crossing } from './split.ts';

export interface Selected extends Range {
  readonly unitKey: number;
}
export interface FootnotePlace {
  readonly unitKey: number;
  readonly offset: number;
  /** 본문에서 찾은 각주 번호. 없으면 문단의 끝이다. */
  readonly marker: string | undefined;
}
export interface StructureRequest {
  readonly kind: UnitKind;
  readonly ranges: readonly Selected[];
  /** 발언: 화자의 이름. 정하지 않으면 줄 앞에서 읽은 이름을 쓰고, 빈 글이면 지정하지 않는다. */
  readonly speaker?: string;
  /** 발언: 줄 앞의 이름을 speaker로 나눈다(처음 값은 그렇다). */
  readonly splitSpeaker?: boolean;
  /** 발언은 화자가 바뀔 때마다, 조목은 줄마다 하나씩 만든다. */
  readonly each?: boolean;
  /** 절: 첫 줄은 제목이다. */
  readonly titled?: boolean;
  /** 절의 제목: 지금 절과 나란히(처음 값) 또는 그 안쪽에. */
  readonly level?: 'beside' | 'inside';
  /** 주석: 고른 줄 가운데 본문인 것의 차례(0부터). */
  readonly quotes?: readonly number[];
  readonly place?: FootnotePlace;
}
export type Refusal =
  'empty' | 'already' | 'in-speech' | 'holds-division' | 'no-place' | 'only-line';
export type StructureResult =
  | { readonly ok: true; readonly doc: XmlDocument; readonly key: number }
  | { readonly ok: false; readonly crossing: Crossing }
  | { readonly ok: false; readonly refused: Refusal };

const refuse = (refused: Refusal): StructureResult => ({ ok: false, refused });
const idOf = (el: XmlElement | undefined) => el && getAttr(el, 'xml:id');
const firstElement = (nodes: readonly XmlNode[]): XmlElement | undefined =>
  nodes.find((n) => isElement(n));

export function makeUnit(start: XmlDocument, request: StructureRequest): StructureResult {
  const picked = pickLines(start, request);
  if (!picked) return refuse('empty');
  if ('crossing' in picked) return { ok: false, crossing: picked.crossing };
  const { doc, keys } = picked;
  const split = doc !== start;
  switch (request.kind) {
    case 'footnote':
      return makeFootnotes(doc, keys, request.place);
    case 'title':
      return makeTitle(doc, keys, request.level ?? 'beside');
    case 'quote':
    case 'paragraph':
      return renameLines(doc, keys, request.kind === 'quote' ? 'quote' : 'p', split);
    case 'speech':
      return makeSpeech(picked, request);
    default:
      return makeDivision(doc, keys, request);
  }
}

interface PickedLines {
  readonly doc: XmlDocument;
  /** 고른 줄(덩이)들의 key. 줄의 일부만 골랐으면 나눈 조각의 것이다. */
  readonly keys: readonly number[];
  /** 나눈 조각 → 처음 문서에서의 자리. */
  readonly origin: ReadonlyMap<number, { readonly key: number; readonly base: number }>;
}

/** 고른 구간을 온전한 줄들로 만든다. 줄의 일부만 골랐으면 그 자리에서 문단을 나눈다. */
function pickLines(
  start: XmlDocument,
  request: StructureRequest,
): PickedLines | { readonly crossing: Crossing } | undefined {
  let doc = start;
  const keys: number[] = [];
  const origin = new Map<number, { key: number; base: number }>();
  for (const range of request.ranges) {
    const el = findElement(doc.root, range.unitKey);
    if (!el || (isFootnote(el) && request.kind !== 'footnote')) continue;
    const line = unitText(el);
    const words = line.slice(range.start, range.end);
    if (words.trim() === '') continue;
    let key = el.key;
    const inSpeech = holderOf(doc, el.key)?.name === 'sp';
    const wraps = ['section', 'gloss', 'saying', 'footnote', 'title'].includes(request.kind);
    if (el.name === 'p' && !(inSpeech && wraps)) {
      const from = range.start + (words.length - words.trimStart().length);
      const to = range.start + words.trimEnd().length;
      const end = to + (/^\s*/.exec(line.slice(to))?.[0].length ?? 0);
      if (end < line.length) {
        const r = splitLine(doc, el.key, end);
        if ('crossing' in r) return r;
        doc = r.doc;
      }
      if (line.slice(0, from).trim() !== '') {
        const r = splitLine(doc, el.key, from);
        if ('crossing' in r) return r;
        doc = r.doc;
        key = r.key;
        origin.set(key, { key: el.key, base: from });
      }
    }
    keys.push(key);
  }
  return keys.length > 0 ? { doc, keys, origin } : undefined;
}

/** 문단 하나를 offset에서 둘로. 앞쪽이 번호와 번호표를 지킨다. */
function splitLine(
  doc: XmlDocument,
  key: number,
  offset: number,
): { readonly doc: XmlDocument; readonly key: number } | { readonly crossing: Crossing } {
  const el = findElement(doc.root, key);
  if (!el) return { doc, key };
  const crossing = crossingAt(el, offset);
  if (crossing) return { crossing };
  const { left, right } = cut(el.children, offset);
  const made = element(el.name, splitNumbers(doc.root, el), right);
  return {
    key: made.key,
    doc: withRoot(
      doc,
      replaceNode(doc.root, key, () => [withChildren(el, left), made]),
    ),
  };
}

/** 고른 줄들을 함께 담은 가장 안쪽 묶음과, 그 자식 가운데 고른 줄이 든 범위. */
function spanOf(doc: XmlDocument, keys: readonly number[]) {
  const boxes = keys.map((k) => boxesOf(doc, k));
  const box = boxes[0]?.findLast((b) => boxes.every((list) => list.some((x) => x.key === b.key)));
  if (!box) return undefined;
  const children = flat(box.children);
  const has = (node: XmlNode) =>
    isElement(node) && keys.some((k) => findElement(node, k) !== undefined);
  return { box, children, from: children.findIndex(has), to: children.findLastIndex(has) };
}

// ── 묶음의 번호 ─────────────────────────────────────────────

const PRINTED = /^\s*(?:제\s*)?(\d{1,3})\s*(?:[.)]|장|절|편)/;
const numeric = (el: XmlElement) => {
  const n = getAttr(el, 'n');
  return n && /^\d+$/.test(n) ? Number(n) : undefined;
};
const family = (el: XmlElement) => {
  const kind = divisionKind(el);
  return kind === 'group' ? 'section' : kind === 'named' ? (getAttr(el, 'type') ?? '') : kind;
};

/**
 * 새 묶음에 번호를 준다. 제목에 찍힌 번호가 있으면 그것을, 없으면 앞의 형제 다음 번호를 쓴다.
 * 뒤의 형제와 번호가 겹칠 때만 뒤의 것을 하나씩 민다(번호표는 바뀌지 않는다).
 */
function numbered(children: readonly XmlNode[], fresh: ReadonlySet<number>): XmlNode[] {
  const out = [...children];
  for (const [i, node] of out.entries()) {
    if (!isDivision(node) || !fresh.has(node.key) || getAttr(node, 'n')) continue;
    const kin = (list: readonly XmlNode[]) =>
      list.flatMap((c) => (isDivision(c) && family(c) === family(node) ? (numeric(c) ?? []) : []));
    const head = node.children.find((c) => isElement(c, 'head'));
    const printed = head && Number(PRINTED.exec(plainText(head))?.[1]);
    const free = printed && !kin(out).includes(printed) ? printed : undefined;
    let last = free ?? Math.max(0, ...kin(out.slice(0, i))) + 1;
    out[i] = withAttr(node, 'n', String(last));
    for (let j = i + 1; j < out.length && !free; j++) {
      const next = out[j];
      if (!isDivision(next) || family(next) !== family(node)) continue;
      if (fresh.has(next.key) && !getAttr(next, 'n')) continue;
      const n = numeric(next);
      if (n === undefined || n > last) break;
      last += 1;
      out[j] = withAttr(next, 'n', String(last));
    }
  }
  return out;
}

// ── 만들기 ─────────────────────────────────────────────────

function makeDivision(
  doc: XmlDocument,
  keys: readonly number[],
  request: StructureRequest,
): StructureResult {
  const span = spanOf(doc, keys);
  if (!span) return refuse('empty');
  const { box, children, from, to } = span;
  const items = children.slice(from, to + 1);
  const used = idsIn(doc.root);
  const fresh = new Set<number>();
  const division = (type: string | undefined, nodes: readonly XmlNode[], n?: string) => {
    const id = nextNumbered(used, 'div');
    used.add(id);
    const made = element('div', { 'xml:id': id, n, type }, settle(nodes));
    fresh.add(made.key);
    return made;
  };
  const own = isElement(box, 'div') && !isWhole(doc, box) ? divisionKind(box) : undefined;
  const body = children.filter((c) => isElement(c) && c.name !== 'head');
  const all = body.length > 0 && body.every((c) => items.includes(c));

  let made: XmlNode[];
  if (request.kind === 'saying') {
    if (own === 'saying' && all && !request.each) return refuse('already');
    const numberOf = (nodes: readonly XmlNode[]) => {
      const first = firstElement(nodes);
      return first && !isDivision(first) ? getAttr(first, 'n') : undefined;
    };
    made = request.each
      ? items.map((c) =>
          isElement(c) && !isDivision(c) ? division(SAYING_TYPE, [c], numberOf([c])) : c,
        )
      : [division(SAYING_TYPE, items, numberOf(items))];
    if (fresh.size === 0) return refuse('already');
  } else if (request.kind === 'gloss') {
    if (own === 'gloss' && all) return refuse('already');
    const lines = items.filter((c) => isElement(c, 'p') || isElement(c, 'quote'));
    const chosen = new Set((request.quotes ?? [0]).map((i) => lines[i]?.key));
    if (!lines.some((l) => chosen.has(l.key))) return refuse('only-line');
    made = [
      division(
        undefined,
        items.map((c) =>
          isElement(c) && lines.some((l) => l.key === c.key)
            ? rename(c, chosen.has(c.key) ? 'quote' : 'p')
            : c,
        ),
      ),
    ];
  } else {
    if ((own === 'section' || own === 'group') && all) return refuse('already');
    const first = firstElement(items);
    made = [
      division(
        undefined,
        request.titled && isElement(first, 'p')
          ? items.map((c) => (c === first ? rename(first, 'head') : c))
          : items,
      ),
    ];
  }
  const next = editBox(doc, box.key, () =>
    numbered([...children.slice(0, from), ...made, ...children.slice(to + 1)], fresh),
  );
  return { ok: true, doc: next, key: [...fresh][0] ?? box.key };
}

/** 이 줄을 제목으로 삼으면 새 절이 지금 절과 나란히 놓일 수 있는가. */
export function sectionAround(doc: XmlDocument, key: number): XmlElement | undefined {
  const box = boxesOf(doc, key).at(-1);
  if (!isElement(box, 'div') || isWhole(doc, box)) return undefined;
  return ['section', 'group'].includes(divisionKind(box)) ? box : undefined;
}

function makeTitle(
  doc: XmlDocument,
  keys: readonly number[],
  level: 'beside' | 'inside',
): StructureResult {
  const key = keys[0] ?? -1;
  if (holderOf(doc, key)?.name === 'sp') return refuse('in-speech');
  const line = findElement(doc.root, key);
  if (!isElement(line) || line.name === 'head') return refuse('already');
  const box = boxesOf(doc, key).at(-1);
  if (!box) return refuse('empty');
  const children = flat(box.children);
  const at = children.findIndex((c) => c.key === key);
  const around = sectionAround(doc, key);
  const head = rename(line, 'head');
  if (around && firstElement(children) === children[at]) {
    return { ok: true, key: box.key, doc: editBox(doc, box.key, (c) => c.with(at, head)) };
  }
  const id = nextNumbered(idsIn(doc.root), 'div');
  const section = (nodes: readonly XmlNode[]) =>
    element('div', { 'xml:id': id }, settle([head, ...nodes]));

  if (around && level === 'beside') {
    const outer = boxesOf(doc, box.key).at(-1);
    if (!outer) return refuse('empty');
    const made = section(children.slice(at + 1));
    const kept = withChildren(box, settle(children.slice(0, at)));
    const next = editBox(doc, outer.key, (list) =>
      numbered(
        list.flatMap((c) => (c.key === box.key ? [kept, made] : [c])),
        new Set([made.key]),
      ),
    );
    return { ok: true, doc: next, key: made.key };
  }
  const until = children.findIndex((c, i) => i > at && isDivision(c));
  const end = until < 0 ? children.length : until;
  const made = section(children.slice(at + 1, end));
  const next = editBox(doc, box.key, (list) =>
    numbered([...list.slice(0, at), made, ...list.slice(end)], new Set([made.key])),
  );
  return { ok: true, doc: next, key: made.key };
}

function renameLines(
  doc: XmlDocument,
  keys: readonly number[],
  name: 'p' | 'quote',
  split: boolean,
): StructureResult {
  let root = doc.root;
  let changed = split;
  for (const key of keys) {
    root = updateElement(root, key, (el) => {
      if (el.name === name || el.name === 'speaker' || isFootnote(el)) return el;
      changed = true;
      return rename(el, name);
    });
  }
  return changed ? { ok: true, doc: withRoot(doc, root), key: keys[0] ?? -1 } : refuse('already');
}

function makeSpeech(picked: PickedLines, request: StructureRequest): StructureResult {
  const { doc, keys, origin } = picked;
  const span = spanOf(doc, keys);
  if (!span) return refuse('empty');
  const { box, children, from, to } = span;
  const before: XmlNode[] = [];
  const after: XmlNode[] = [];
  const lines: { node: XmlNode; who: string | undefined; whole: boolean }[] = [];
  const opened: { id: string | undefined; to: string | undefined; who: string | undefined }[] = [];
  const used = idsIn(doc.root);

  for (const item of children.slice(from, to + 1)) {
    if (isDivision(item)) return refuse('holds-division');
    if (!isElement(item, 'sp')) {
      const node = isElement(item, 'head') ? rename(item, 'p') : item;
      lines.push({ node, who: undefined, whole: false });
      continue;
    }
    // 이미 발언인 것: 고른 문단만 꺼내고, 앞뒤에 남는 문단은 그 화자의 발언으로 둔다.
    const who = getAttr(item, 'who');
    const inner = item.children.filter((c) => !isElement(c, 'speaker'));
    const chosen = inner.map((c) => keys.includes(c.key));
    const some = chosen.includes(true);
    const a = some ? chosen.indexOf(true) : 0;
    const b = some ? chosen.lastIndexOf(true) : inner.length - 1;
    const tail = inner.slice(b + 1);
    if (a > 0) {
      before.push(withChildren(item, item.children.slice(0, item.children.indexOf(inner[a]!))));
      for (const node of inner.slice(a, b + 1)) lines.push({ node, who, whole: true });
    } else {
      const parts = explode(
        withChildren(
          item,
          item.children.filter((c) => !tail.includes(c)),
        ),
      );
      const first = firstElement(parts);
      opened.push({ id: idOf(item), to: idOf(first), who });
      if (idOf(item)) used.delete(idOf(item) ?? '');
      for (const node of parts) lines.push({ node, who, whole: true });
    }
    const next = firstElement(tail);
    if (next) {
      const n = getAttr(next, 'n');
      const id = freeId(used, toId(`sp${n ?? ''}`, 'sp'));
      used.add(id);
      after.push(element('sp', { 'xml:id': id, n, who }, tail));
    }
  }

  // 화자가 바뀌는 곳에서 나눈다.
  const groups: (typeof lines)[] = [];
  for (const [i, line] of lines.entries()) {
    const more = lines.slice(i + 1).some((l) => isElement(l.node));
    const starts =
      request.each && isElement(line.node, 'p') && findSpeaker(unitText(line.node), more);
    const last = groups.at(-1);
    if (!last || (starts && last.some((l) => isElement(l.node)))) groups.push([line]);
    else last.push(line);
  }

  const made: { sp: XmlElement; name: string }[] = [];
  for (const group of groups) {
    const nodes = group.map((l) => l.node);
    const first = firstElement(nodes);
    if (!isElement(first)) continue;
    const others = nodes.slice(nodes.indexOf(first) + 1);
    const more = others.some((c) => isElement(c));
    const line = unitText(first);
    const found =
      request.splitSpeaker !== false && first.name === 'p' ? findSpeaker(line, more) : undefined;
    let content = nodes;
    if (found && found.end >= line.length) {
      // 이름만 적힌 줄은 번호표째 화자 이름이 된다.
      content = nodes.map((c) => (c === first ? rename(first, 'speaker') : c));
    } else if (found) {
      const crossing = crossingAt(first, found.end);
      if (crossing && !group[0]?.whole) {
        const from = origin.get(first.key) ?? { key: first.key, base: 0 };
        return {
          ok: false,
          crossing: { ...crossing, unitKey: from.key, offset: from.base + crossing.offset },
        };
      }
      if (!crossing) {
        const { left, right } = cut(first.children, found.end);
        content = nodes.flatMap((c) =>
          c === first ? [element('speaker', {}, left), withChildren(first, right)] : [c],
        );
      }
    }
    const n = getAttr(first, 'n');
    const id = freeId(used, n ? toId(`sp${n}`, 'sp') : nextNumbered(used, 'sp'));
    used.add(id);
    const old = personOf(doc, group.find((l) => l.who)?.who)?.name;
    const name = request.each
      ? (found?.name ?? old ?? request.speaker ?? '')
      : (request.speaker ?? found?.name ?? old ?? '');
    made.push({ sp: element('sp', { 'xml:id': id, n }, content), name });
  }

  let next = editBox(doc, box.key, () => [
    ...children.slice(0, from),
    ...before,
    ...made.map((m) => m.sp),
    ...after,
    ...children.slice(to + 1),
  ]);
  for (const { sp, name } of made) next = setSpeaker(next, sp.key, name);
  for (const o of opened) {
    if (o.id && !idsIn(next.root).has(o.id)) next = withRoot(next, redirect(next.root, o.id, o.to));
    next = dropUnusedPerson(next, o.who);
  }
  return { ok: true, doc: next, key: made[0]?.sp.key ?? box.key };
}

// ── 각주 ──────────────────────────────────────────────────

const MARKER = /^\s*(\[\d{1,3}\]|\(\d{1,3}\)|\d{1,3}[).]|[*†‡]{1,3}|[①-⑳])/;
const RAISED = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/** 각주가 달릴 만한 자리. 같은 번호가 적힌 곳을 가까운 것부터, 없으면 앞 문단의 끝. */
export function footnotePlaces(doc: XmlDocument, key: number): FootnotePlace[] {
  const units = unitsOf(doc);
  const at = units.findIndex((u) => u.el.key === key);
  const before = units
    .slice(0, Math.max(at, 0))
    .filter((u) => u.el.name === 'p' || u.el.name === 'quote')
    .reverse();
  const marker = MARKER.exec(units[at]?.text ?? '')?.[1];
  const digits = marker?.replace(/\D/g, '');
  const forms = new Set(
    marker === undefined
      ? []
      : digits
        ? [
            marker,
            `${digits})`,
            `[${digits}]`,
            [...digits].map((d) => RAISED[Number(d)] ?? '').join(''),
          ].filter((f) => !f.endsWith('.'))
        : [marker],
  );
  const places: FootnotePlace[] = [];
  for (const unit of before) {
    for (const form of forms) {
      for (let i = unit.text.lastIndexOf(form); i >= 0;) {
        const partOfNumber = /[\d⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(
          `${unit.text[i - 1] ?? ''}${unit.text[i + form.length] ?? ''}`,
        );
        const offset = i + form.length;
        const known = places.some((p) => p.unitKey === unit.el.key && p.offset === offset);
        // 줄 맨 앞의 번호는 다른 각주이거나 단위의 번호다.
        if (!partOfNumber && !known && unit.text.slice(0, i).trim() !== '')
          places.push({ unitKey: unit.el.key, offset, marker: form });
        i = i === 0 ? -1 : unit.text.lastIndexOf(form, i - 1);
      }
    }
  }
  const ends = before
    .filter((u) => !MARKER.test(u.text))
    .slice(0, 2)
    .map((u) => ({ unitKey: u.el.key, offset: u.text.length, marker: undefined }));
  return [...places.slice(0, 4), ...ends];
}

function insertAt(children: readonly XmlNode[], offset: number, node: XmlNode): XmlNode[] {
  let pos = 0;
  for (const [i, child] of children.entries()) {
    const to = pos + plainText(child).length;
    if (isElement(child) && pos < offset && offset < to) {
      return children.with(i, withChildren(child, insertAt(child.children, offset - pos, node)));
    }
    if (child.kind === 'text' && pos < offset && offset < to) {
      const { left, right } = cut([child], offset - pos);
      return [...children.slice(0, i), ...left, node, ...right, ...children.slice(i + 1)];
    }
    if (pos >= offset && to > pos) return [...children.slice(0, i), node, ...children.slice(i)];
    pos = to;
  }
  return [...children, node];
}

function makeFootnotes(
  start: XmlDocument,
  keys: readonly number[],
  chosen: FootnotePlace | undefined,
): StructureResult {
  let doc = start;
  let last = -1;
  for (const key of keys) {
    const line = findElement(doc.root, key);
    if (!line || line.name !== 'p') continue;
    const holder = holderOf(doc, key);
    if (!holder) continue;
    if (holder.name === 'sp' && holder.children.filter((c) => isElement(c, 'p')).length < 2)
      return refuse('only-line');
    const place = (keys.length === 1 ? chosen : undefined) ?? footnotePlaces(doc, key)[0];
    if (!place) return refuse('no-place');
    const note = withAttr(rename(line, 'note'), 'type', '각주');
    doc = editBox(doc, holder.key, (list) => list.filter((c) => c.key !== key));
    doc = withRoot(
      doc,
      updateElement(doc.root, place.unitKey, (el) =>
        withChildren(el, insertAt(el.children, place.offset, note)),
      ),
    );
    if (last < 0) last = key;
  }
  return last < 0 ? refuse('empty') : { ok: true, doc, key: last };
}

// ── 풀기, 합치기, 바꾸기 ────────────────────────────────────

/** 단위를 푼다. 글자는 남고 문단으로 돌아간다. 문단이나 글 전체는 풀 것이 없다. */
export function dissolve(doc: XmlDocument, key: number): XmlDocument {
  const el = findElement(doc.root, key);
  if (!el || el.name === 'p' || isWhole(doc, el)) return doc;
  if (el.name === 'head' || el.name === 'quote') {
    const box = holderOf(doc, key);
    return box
      ? editBox(doc, box.key, (c) => c.map((x) => (x.key === key ? rename(el, 'p') : x)))
      : doc;
  }
  if (isFootnote(el)) return dissolveFootnote(doc, el);
  const holder = holderOf(doc, key);
  if (!holder || (el.name !== 'sp' && !isDivision(el))) return doc;
  const parts = explode(el);
  const next = editBox(doc, holder.key, (list) =>
    list.flatMap((c) => (c.key === key ? parts : [c])),
  );
  return dropUnusedPerson(
    withRoot(next, redirect(next.root, idOf(el), idOf(firstElement(parts)))),
    getAttr(el, 'who'),
  );
}

/** 각주를 다시 한 줄로 내린다. 이어지는 문단들의 맨 끝에 놓인다. */
function dissolveFootnote(doc: XmlDocument, note: XmlElement): XmlDocument {
  const unit = unitsOf(doc).find((u) => u.el.key !== note.key && findElement(u.el, note.key));
  const holder = unit && holderOf(doc, unit.el.key);
  if (!unit || !holder) return doc;
  const without = withRoot(
    doc,
    replaceNode(doc.root, note.key, () => []),
  );
  const line = withAttr(rename(note, 'p'), 'type', undefined);
  return editBox(without, holder.key, (list) => {
    const at = list.findIndex((c) => c.key === unit.el.key);
    const until = list.findIndex((c, i) => i > at && isDivision(c));
    return list.toSpliced(until < 0 ? list.length : until, 0, line);
  });
}

export type JoinHow = 'merge' | 'into-speech' | 'into-division';
interface Join {
  readonly how: JoinHow;
  readonly previous: XmlElement;
}

/** 바로 앞의 것과 합칠 수 있는가: 문단과 문단은 한 문단으로, 앞이 발언이나 묶음이면 그 안으로. */
export function joinable(doc: XmlDocument, key: number): Join | undefined {
  const el = findElement(doc.root, key);
  const holder = holderOf(doc, key);
  if (!el || !holder || isFootnote(el)) return undefined;
  const list = flat(holder.children).filter((c) => isElement(c));
  const previous = list[list.findIndex((c) => c.key === key) - 1];
  if (!previous || !(el.name === 'p' || el.name === 'sp' || isDivision(el))) return undefined;
  if (el.name === 'p' && previous.name === 'p') return { how: 'merge', previous };
  if (previous.name === 'sp' && !isDivision(el)) return { how: 'into-speech', previous };
  return isDivision(previous) ? { how: 'into-division', previous } : undefined;
}

export function joinPrevious(doc: XmlDocument, key: number): XmlDocument {
  const join = joinable(doc, key);
  const el = findElement(doc.root, key);
  const holder = holderOf(doc, key);
  if (!join || !el || !holder) return doc;
  const { previous, how } = join;
  const keep = el.name === 'p' || (el.name === 'sp' && how === 'into-division');
  const parts = keep ? [el] : explode(el);
  const joined =
    how === 'merge'
      ? withChildren(previous, joinText(previous.children, el.children))
      : withChildren(
          previous,
          how === 'into-speech'
            ? [...previous.children, ...parts]
            : settle([...flat(previous.children), ...parts]),
        );
  let next = editBox(doc, holder.key, (list) =>
    list.flatMap((c) => (c.key === key ? [] : [c.key === previous.key ? joined : c])),
  );
  if (how === 'merge') next = withRoot(next, redirect(next.root, idOf(el), idOf(previous)));
  else if (!keep) {
    next = withRoot(next, redirect(next.root, idOf(el), idOf(firstElement(parts))));
    next = dropUnusedPerson(next, getAttr(el, 'who'));
  }
  return next;
}

/** 단위의 종류를 바꾼다. 묶음끼리 바꾸면 번호표와 번호가 그대로다. */
export function changeUnit(doc: XmlDocument, key: number, kind: UnitKind): StructureResult {
  const el = findElement(doc.root, key);
  if (!el) return refuse('empty');
  if (isDivision(el) && ['section', 'saying', 'gloss'].includes(kind)) {
    const children = flat(el.children);
    const first = firstElement(children);
    const next = children.map((c) => {
      if (kind === 'gloss') {
        return c === first && isElement(c) && ['p', 'head'].includes(c.name)
          ? rename(c, 'quote')
          : c;
      }
      return isElement(c, 'quote') ? rename(c, 'p') : c;
    });
    if (kind === 'gloss' && !isElement(first)) return refuse('empty');
    if (kind === 'gloss' && !['p', 'head', 'quote'].includes(isElement(first) ? first.name : ''))
      return refuse('only-line');
    const made = withChildren(
      withAttr(el, 'type', kind === 'saying' ? SAYING_TYPE : undefined),
      settle(next),
    );
    return {
      ok: true,
      key,
      doc: withRoot(
        doc,
        updateElement(doc.root, key, () => made),
      ),
    };
  }
  const inside = unitsOf(doc).filter((u) => findElement(el, u.el.key) && !isFootnote(u.el));
  const loose = dissolve(doc, key);
  const made = makeUnit(loose, {
    kind,
    ranges: inside.flatMap((u) => {
      const line = findElement(loose.root, u.el.key);
      return line ? [{ unitKey: line.key, start: 0, end: unitText(line).length }] : [];
    }),
  });
  if (!made.ok) return made;
  // 단위에 붙인 범주(ana), 가리킨 단위, 확신의 정도는 새 단위로 따라간다.
  const root = updateElement(made.doc.root, made.key, (unit) =>
    ['ana', 'corresp', 'cert'].reduce((u, name) => {
      const value = getAttr(el, name);
      return value === undefined ? u : withAttr(u, name, value);
    }, unit),
  );
  return { ...made, doc: withRoot(made.doc, root) };
}
