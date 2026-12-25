/** 전거 표: 같은 대상의 여러 이름을 식별자 하나로 묶은 것. standOff에 둔다(docs/형식/TEI_저장모양.md 7절). */
import { idsIn, redirect, toId } from '../structure/ids.ts';
import { addSpeaker } from '../structure/people.ts';
import { cleanValue } from '../tei/elements.ts';
import { pruneHeader } from '../tei/headerParts.ts';
import { editStandOff, standOffOf } from '../tei/standOff.ts';
import { fullText } from '../tei/units.ts';
import {
  childElement,
  descendants,
  element,
  getAttr,
  isElement,
  updateElement,
  withAttr,
  withChildren,
  withRoot,
  type XmlDocument,
  type XmlElement,
} from '../xml/tree.ts';

export interface Draft {
  readonly id: string;
  readonly name: string;
  readonly kind: string;
  /** 함께 묶은 이름들. 본문의 글자와 견주므로 적힌 그대로 둔다. */
  readonly names: readonly string[];
  readonly note: string;
  readonly outside: string;
}
export interface Entry extends Draft {
  readonly key: number;
}

interface Shape {
  readonly list: string;
  readonly item: string;
  readonly name: string;
}
const SHAPES: Readonly<Record<string, Shape>> = {
  인물: { list: 'listPerson', item: 'person', name: 'persName' },
  저작: { list: 'listBibl', item: 'bibl', name: 'title' },
  장소: { list: 'listPlace', item: 'place', name: 'placeName' },
  집단: { list: 'listOrg', item: 'org', name: 'orgName' },
};
const OTHER: Shape = { list: 'list', item: 'item', name: 'name' };
export const KINDS = Object.keys(SHAPES);
const shapeOf = (kind: string): Shape => SHAPES[kind] ?? OTHER;

/** 표시의 요소로 짐작한 종류. 모르면 범주의 이름을 그대로 쓴다. */
export const kindFor = (tag: string, category: string): string =>
  KINDS.find((k) => SHAPES[k]?.name === tag) ?? cleanValue(category);

/** 이 종류의 항목이 이 요소의 표시를 맡을 수 있는가. 책 『순자』가 사람 순자에 이어지지 않게 한다. */
export function suits(kind: string, tag: string): boolean {
  const own = SHAPES[kind]?.name;
  if (!own) return true;
  return tag === own || tag === 'rs' || (kind === '집단' && tag === 'persName');
}

export const tidy = (s: string): string => s.normalize('NFC').replace(/\s+/g, ' ').trim();
const lists = (doc: XmlDocument): XmlElement[] =>
  (standOffOf(doc)?.children ?? [])
    .filter((c) => isElement(c))
    .filter((c) => c.name === OTHER.list || KINDS.some((k) => SHAPES[k]?.list === c.name));

export function entriesOf(doc: XmlDocument): Entry[] {
  return lists(doc).flatMap((list) => {
    const natural = KINDS.find((k) => SHAPES[k]?.list === list.name);
    const kind = natural ?? getAttr(list, 'type') ?? '';
    const shape = shapeOf(kind);
    return list.children.flatMap((el): Entry[] => {
      if (!isElement(el, shape.item)) return [];
      const id = getAttr(el, 'xml:id');
      if (!id) return [];
      const names = el.children.filter((c) => isElement(c, shape.name));
      const main = names.find((n) => getAttr(n, 'type') === '대표') ?? names[0];
      const text = (name: string) => {
        const child = childElement(el, name);
        return child ? tidy(fullText(child)) : '';
      };
      return [
        {
          key: el.key,
          id,
          kind,
          name: main ? tidy(fullText(main)) : id,
          names: names.filter((n) => n !== main).map((n) => tidy(fullText(n))),
          note: text('note'),
          outside: text('idno'),
        },
      ];
    });
  });
}

/** 식별자로 쓸 수 없는 까닭. 쓸 수 있으면 undefined. */
export function idProblem(doc: XmlDocument, id: string, own?: string): string | undefined {
  if (id === '') return '식별자를 적어 주세요.';
  if (/\s/.test(id)) return '식별자에는 빈칸을 쓸 수 없습니다. 밑줄(_)로 이어 주세요.';
  if (/^\p{Nd}/u.test(id)) return '식별자는 숫자로 시작할 수 없습니다. 앞에 글자를 붙여 주세요.';
  if (!/^[\p{L}_][\p{L}\p{M}\p{Nd}_.-]*$/u.test(id))
    return '식별자에는 글자, 숫자, 밑줄(_), 붙임표(-), 마침표(.)만 쓸 수 있습니다.';
  if (id !== own && idsIn(doc.root).has(id) && !speaker(doc, id))
    return entriesOf(doc).some((e) => e.id === id)
      ? `“${id}”은(는) 이미 다른 항목의 식별자입니다. 구별하는 말을 이어 붙여 주세요(예: ${id}_책).`
      : `“${id}”은(는) 이 문서의 다른 곳에서 번호표로 쓰고 있습니다. 다른 이름을 적어 주세요.`;
  return undefined;
}

/** 헤더에 화자로 적힌 사람. */
const speaker = (doc: XmlDocument, id: string): XmlElement | undefined => {
  const header = childElement(doc.root, 'teiHeader');
  return header
    ? [...descendants(header)].find((el) => el.name === 'person' && getAttr(el, 'xml:id') === id)
    : undefined;
};
const speakerNamed = (doc: XmlDocument, name: string): string | undefined => {
  const header = childElement(doc.root, 'teiHeader');
  const found = header
    ? [...descendants(header)].find((el) => {
        const n = el.name === 'person' ? childElement(el, 'persName') : undefined;
        return n && tidy(fullText(n)) === tidy(name);
      })
    : undefined;
  return found && getAttr(found, 'xml:id');
};

/** 이름으로 지어 주는 식별자. 겹치면 책은 "_책", 나머지는 "_2"를 붙인다. */
export function suggestId(doc: XmlDocument, name: string, kind: string): string {
  if (kind === '인물') {
    const same = speakerNamed(doc, name);
    if (same) return same;
  }
  const plain = toId(
    tidy(name)
      .replace(/\s/g, '_')
      .replace(/[『』「」《》〈〉]/g, ''),
    '대상',
  );
  const used = idsIn(doc.root);
  if (!used.has(plain)) return plain;
  const base = kind === '저작' ? `${plain}_책` : plain;
  if (!used.has(base)) return base;
  let n = 2;
  while (used.has(`${base}_${n}`)) n++;
  return `${base}_${n}`;
}

export type EntryResult =
  | { readonly ok: true; readonly doc: XmlDocument }
  | { readonly ok: false; readonly message: string };

function build(draft: Draft, rest: XmlElement['children'] = []): XmlElement {
  const shape = shapeOf(draft.kind);
  const others = [...new Set(draft.names.map(tidy))].filter((n) => n && n !== tidy(draft.name));
  return element(shape.item, { 'xml:id': draft.id }, [
    element(shape.name, { type: '대표' }, [tidy(draft.name)]),
    ...others.map((n) => element(shape.name, { type: '다른이름' }, [n])),
    ...(tidy(draft.outside) ? [element('idno', {}, [tidy(draft.outside)])] : []),
    ...(tidy(draft.note) ? [element('note', {}, [tidy(draft.note)])] : []),
    ...rest,
  ]);
}
const checked = (draft: Draft): Draft => ({
  ...draft,
  id: draft.id.normalize('NFC').trim(),
  kind: cleanValue(draft.kind),
});
const missing = (d: Draft): string | undefined =>
  !tidy(d.name)
    ? '대표 이름을 적어 주세요.'
    : !d.kind
      ? '종류를 적어 주세요(인물, 저작, 장소, 집단, 또는 지은 이름).'
      : undefined;

const ofKind = (kind: string) => (el: XmlElement) =>
  el.name === shapeOf(kind).list && (kind in SHAPES || getAttr(el, 'type') === kind);
const put = (doc: XmlDocument, kind: string, item: XmlElement): XmlDocument =>
  editStandOff(doc, (children) => {
    const known = children.find(ofKind(kind));
    return known
      ? children.map((c) => (c === known ? withChildren(c, [...c.children, item]) : c))
      : [...children, element(shapeOf(kind).list, { type: kind }, [item])];
  });
/** 항목을 빼고, 비게 된 묶음도 뺀다. */
const take = (doc: XmlDocument, key: number): XmlDocument =>
  editStandOff(doc, (children) =>
    children.flatMap((c) => {
      const kept = c.children.filter((x) => x.key !== key);
      if (kept.length === c.children.length) return [c];
      return kept.some((x) => isElement(x)) ? [withChildren(c, kept)] : [];
    }),
  );

export function addEntry(doc: XmlDocument, value: Draft): EntryResult {
  const draft = checked(value);
  const message = missing(draft) ?? idProblem(doc, draft.id);
  if (message) return { ok: false, message };
  // 화자로 이미 적힌 사람이면 옮겨 온다. 한 사람은 한 곳에만 적힌다.
  const known = speaker(doc, draft.id);
  if (known && draft.kind !== '인물')
    return {
      ok: false,
      message: `“${draft.id}”은(는) 화자의 번호표입니다. 다른 식별자를 적어 주세요.`,
    };
  const extra = known?.children.filter((c) => !isElement(c, 'persName')) ?? [];
  return {
    ok: true,
    doc: put(known ? pruneHeader(doc, known.key) : doc, draft.kind, build(draft, extra)),
  };
}

const isSpeaker = (doc: XmlDocument, id: string) =>
  [...descendants(doc.root)].some((el) => getAttr(el, 'who') === `#${id}`);

/** 항목을 고친다. 식별자를 바꾸면 연결된 표시도 함께 바뀐다. */
export function changeEntry(doc: XmlDocument, id: string, value: Draft): EntryResult {
  const draft = checked(value);
  const old = entriesOf(doc).find((e) => e.id === id);
  if (!old) return { ok: false, message: '이 항목을 찾지 못했습니다.' };
  const message = missing(draft) ?? idProblem(doc, draft.id, id);
  if (message) return { ok: false, message };
  if (draft.id !== id && speaker(doc, draft.id))
    return {
      ok: false,
      message: `“${draft.id}”은(는) 화자의 번호표입니다. 다른 식별자를 적어 주세요.`,
    };
  if (draft.kind !== '인물' && isSpeaker(doc, id))
    return { ok: false, message: '이 항목은 발언의 화자이기도 해서 종류가 “인물”이어야 합니다.' };
  const root = redirect(doc.root, id, draft.id);
  let next = withRoot(doc, root);
  const shape = shapeOf(old.kind);
  const el = [...descendants(root)].find((x) => x.key === old.key);
  const extra =
    el?.children.filter((c) => !(isElement(c) && [shape.name, 'idno', 'note'].includes(c.name))) ??
    [];
  const made = build(draft, extra);
  if (old.kind === draft.kind) {
    next = withRoot(
      next,
      updateElement(next.root, old.key, () => ({ ...made, key: old.key })),
    );
  } else next = put(take(next, old.key), draft.kind, made);
  return { ok: true, doc: sortRefs(next) };
}

/** 두 항목을 하나로. from을 가리키던 표시는 모두 into를 가리킨다. */
export function mergeEntries(doc: XmlDocument, from: string, into: string): EntryResult {
  const all = entriesOf(doc);
  const a = all.find((e) => e.id === from);
  const b = all.find((e) => e.id === into);
  if (!a || !b || a === b) return { ok: false, message: '합칠 항목을 골라 주세요.' };
  if (a.kind !== b.kind)
    return {
      ok: false,
      message: '종류가 다른 항목은 합칠 수 없습니다. 종류를 먼저 같게 해 주세요.',
    };
  const next = take(withRoot(doc, redirect(doc.root, from, into)), a.key);
  return changeEntry(next, into, {
    ...b,
    names: [...b.names, a.name, ...a.names],
    note: b.note || a.note,
    outside: b.outside || a.outside,
  });
}

/** 항목을 없앤다. 연결만 풀리고 본문의 표시는 남는다. */
export function removeEntry(doc: XmlDocument, id: string): XmlDocument {
  const entry = entriesOf(doc).find((e) => e.id === id);
  if (!entry) return doc;
  const next = withRootRefs(take(doc, entry.key), (ids) => ids.filter((x) => x !== `#${id}`));
  // 발언의 화자이기도 하면 헤더의 화자 목록으로 돌려보낸다.
  return isSpeaker(doc, id) ? addSpeaker(next, id, entry.name) : next;
}

/** 본문의 모든 ref를 고쳐 적는다. 바깥 주소(#으로 시작하지 않는 것)는 건드리지 않는다. */
function withRootRefs(
  doc: XmlDocument,
  fn: (ids: readonly string[]) => readonly string[],
): XmlDocument {
  const text = childElement(doc.root, 'text');
  if (!text) return doc;
  let root = doc.root;
  for (const el of descendants(text)) {
    const ref = getAttr(el, 'ref');
    if (!ref?.includes('#')) continue;
    const words = ref.split(/\s+/).filter(Boolean);
    const next = [...new Set(fn(words))].join(' ');
    if (next !== ref)
      root = updateElement(root, el.key, (x) => withAttr(x, 'ref', next || undefined));
  }
  return withRoot(doc, root);
}
/** 식별자의 차례는 전거 표의 차례. 어떤 순서로 연결했든 같은 글이 된다. */
function sortRefs(doc: XmlDocument): XmlDocument {
  const order = new Map(entriesOf(doc).map((e, i) => [`#${e.id}`, i]));
  const at = (x: string) => order.get(x) ?? Infinity;
  return withRootRefs(doc, (ids) => [...ids].sort((a, b) => (at(a) === at(b) ? 0 : at(a) - at(b))));
}

/** 표시 하나를 이 대상들에 연결한다. 빈 목록이면 연결을 푼다. */
export function setLinks(doc: XmlDocument, key: number, ids: readonly string[]): XmlDocument {
  const root = updateElement(doc.root, key, (el) => {
    const outside = (getAttr(el, 'ref') ?? '').split(/\s+/).filter((x) => x && !x.startsWith('#'));
    return withAttr(el, 'ref', [...ids.map((x) => `#${x}`), ...outside].join(' ') || undefined);
  });
  return sortRefs(withRoot(doc, root));
}
