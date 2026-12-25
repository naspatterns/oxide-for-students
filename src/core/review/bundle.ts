/**
 * 검토 꾸러미: 내 표시를 뺀 대목 + 스키마 표 + 규칙서. 형식 명세는 docs/형식/검토꾸러미.md.
 * 여기에는 주고받는 길이 없다. 지금은 파일로 오가고, 뒤에 서버가 생겨도 이 글이 그대로 오간다.
 */
import { settle } from '../structure/blocks.ts';
import { personOf } from '../structure/people.ts';
import { unitLabel, unitList } from '../schema-table/marks.ts';
import { EMPTY_HEADER, readHeader, writeHeader } from '../tei/header.ts';
import { insertHeaderPart } from '../tei/headerParts.ts';
import { TEI_NS, unitsOf } from '../tei/units.ts';
import { parseXml } from '../xml/parse.ts';
import { serialize } from '../xml/serialize.ts';
import {
  descendants,
  element,
  findElement,
  getAttr,
  isElement,
  mergeText,
  updateElement,
  withAttr,
  withRoot,
  type XmlDocument,
  type XmlElement,
  type XmlNode,
} from '../xml/tree.ts';
import { idsIn, freeId } from '../structure/ids.ts';
import { sharedMarks, toAnnotations, type Lines } from './annotations.ts';

export const FORMAT = 'oxide-for-students/review';
/** 이 앱이 읽을 수 있는 가장 높은 판. 표시를 가린 꾸러미는 1, 의견을 다는 꾸러미는 2로 적는다. */
export const VERSION = 2;
const BLIND = 1;

export interface BundleLine {
  readonly id: string;
  readonly text: string;
}
export interface BundleUnit {
  readonly id: string;
  /** "발언 12 소크라테스" */
  readonly label: string;
  /** target: 표시할 대목 / context: 앞뒤 맥락(읽기만 한다) */
  readonly role: 'target' | 'context';
  readonly lines: readonly BundleLine[];
}
export interface Bundle {
  readonly format: typeof FORMAT;
  readonly version: number;
  readonly id: string;
  readonly kind: 'request' | 'response';
  /** blind: 부탁한 이의 표시를 가렸다. / open: 표시를 보이고 의견을 받는다. */
  readonly mode: 'blind' | 'open';
  readonly created: string;
  /** 이름이나 별명. 비워도 된다. */
  readonly from: string;
  readonly document: { readonly title: string; readonly section?: string };
  readonly units: readonly BundleUnit[];
  /** 표시를 뺀 대목만 담은 TEI. 부탁할 때만 있다. */
  readonly tei?: string;
  readonly schemaTable?: string;
  readonly guide?: { readonly name: string; readonly text: string };
  /** W3C 웹 주석. 표시(가린 꾸러미의 결과, 열린 꾸러미의 부탁)나 의견(열린 꾸러미의 결과). */
  readonly annotations?: readonly unknown[];
  /** 의견을 단 짝의 총평. */
  readonly review?: Assessment;
}
export interface Assessment {
  /** 규칙서와 일치한 표시. */
  readonly agreed: number;
  readonly total: number;
  /** 규칙서만으로 판단할 수 없었던 구절. */
  readonly unclear: string;
}

/** 앞의 세 단위와 뒤의 한 단위. 어느 대목을 고르든 같아서 내 표시에 관해 아무것도 알려 주지 않는다. */
const BEFORE = 3;
const AFTER = 1;

/** 단위와 줄에 번호표가 없으면 차례로 지어 붙인다. 같은 문서이면 언제나 같은 번호표다. */
export function withIds(start: XmlDocument): XmlDocument {
  let root = start.root;
  const used = new Set(idsIn(root));
  const give = (key: number, wanted: string) => {
    const el = findElement(root, key);
    if (!el || getAttr(el, 'xml:id')) return;
    const id = freeId(used, wanted);
    used.add(id);
    root = updateElement(root, key, (x) => withAttr(x, 'xml:id', id));
  };
  unitList(start).forEach((u, i) => give(u.key, `단위${i + 1}`));
  unitsOf(start).forEach((u, i) => give(u.el.key, `줄${i + 1}`));
  return withRoot(start, root);
}

/** 표시를 걷어 낸다. 구조(발언, 화자, 문단, 각주)와 글자는 그대로다. */
export function strip(el: XmlElement, lines: ReadonlySet<number>): XmlElement {
  const keep = ['xml:id', 'n', 'who', ...(['div', 'note'].includes(el.name) ? ['type'] : [])];
  const inside = (nodes: readonly XmlNode[]): XmlNode[] =>
    nodes.flatMap((node): XmlNode[] => {
      if (node.kind === 'text') return [node];
      if (node.kind !== 'element') return [];
      if (lines.has(node.key)) return [strip(node, lines)];
      if (node.name === 'note') return [];
      if (node.children.length === 0) return [node];
      return inside(node.children);
    });
  const line = lines.has(el.key);
  return {
    ...el,
    attrs: el.attrs.filter((a) => keep.includes(a.name)),
    children: line
      ? mergeText(inside(el.children))
      : el.children.flatMap((c) => (isElement(c) ? [strip(c, lines)] : [])),
  };
}

export const linesIn = (doc: XmlDocument, unit: XmlElement): BundleLine[] =>
  unitsOf(doc).flatMap((u) =>
    findElement(unit, u.el.key) ? [{ id: getAttr(u.el, 'xml:id') ?? '', text: u.text }] : [],
  );

export interface RequestOptions {
  /** 검토받을 단위의 key(unitList의 것). */
  readonly key: number;
  readonly schemaTable: string;
  readonly guide: { readonly name: string; readonly text: string } | undefined;
  readonly from: string;
  readonly id: string;
  readonly now: string;
}

export interface MadeRequest {
  readonly bundle: Bundle;
  /** 보낼 때의 내 표시. 꾸러미에는 넣지 않고 이 컴퓨터에 남겨 둔다. */
  readonly mine: readonly unknown[];
}

export function makeRequest(doc: XmlDocument, options: RequestOptions): MadeRequest | undefined {
  const full = withIds(doc);
  const all = unitList(full);
  const at = all.findIndex((u) => u.key === options.key);
  if (at < 0) return undefined;
  const chosen = all.slice(Math.max(0, at - BEFORE), at + AFTER + 1);
  const lines = new Set(unitsOf(full).map((u) => u.el.key));
  const units: BundleUnit[] = [];
  const parts: XmlElement[] = [];
  for (const u of chosen) {
    const el = findElement(full.root, u.key);
    if (!el || !u.id) continue;
    const clean = strip(el, lines);
    // 각주는 스스로 덩이가 될 수 없으므로 문단으로 담는다.
    parts.push(clean.name === 'note' ? { ...clean, name: 'p', attrs: noType(clean) } : clean);
    units.push({
      id: u.id,
      label: unitLabel(full, el),
      role: u.key === options.key ? 'target' : 'context',
      lines: linesIn(full, el),
    });
  }
  const title = readHeader(doc).title;
  const target = units.find((u) => u.role === 'target');
  if (!target) return undefined;
  const mine = toAnnotations(
    sharedMarks(full, [target.id]),
    linesOf(units),
    options.from,
    options.now,
  );
  return {
    mine,
    bundle: {
      format: FORMAT,
      version: BLIND,
      id: options.id,
      kind: 'request',
      mode: 'blind',
      created: options.now,
      from: options.from,
      document: { title },
      units,
      tei: serialize(smallDocument(full, title, parts)).text,
      schemaTable: options.schemaTable,
      ...(options.guide ? { guide: options.guide } : {}),
    },
  };
}
export const noType = (el: XmlElement) => el.attrs.filter((a) => a.name !== 'type');

export function smallDocument(
  full: XmlDocument,
  title: string,
  parts: readonly XmlElement[],
): XmlDocument {
  let doc = writeHeader(
    {
      prolog: full.prolog.filter((n) => n.kind === 'pi' && n.target === 'xml-model'),
      root: element('TEI', { xmlns: TEI_NS }, [
        element('text', {}, [element('body', {}, [element('div', {}, settle(parts))])]),
      ]),
      epilog: [],
    },
    { ...EMPTY_HEADER, title },
  );
  const whos = new Set(
    parts.flatMap((p) => [...descendants(p)].flatMap((el) => getAttr(el, 'who') ?? [])),
  );
  const people = [...whos].flatMap((who) => personOf(full, who) ?? []);
  if (people.length > 0) {
    doc = insertHeaderPart(
      doc,
      ['profileDesc', 'particDesc'],
      element(
        'listPerson',
        {},
        people.map((p) =>
          element('person', { 'xml:id': p.id }, [element('persName', {}, [p.name])]),
        ),
      ),
    );
  }
  return doc;
}

export const linesOf = (units: readonly BundleUnit[]): Lines => {
  const map = new Map(units.flatMap((u) => u.lines.map((l) => [l.id, l.text] as const)));
  return { get: (id) => map.get(id) };
};
export const targetUnit = (bundle: Bundle): BundleUnit | undefined =>
  bundle.units.find((u) => u.role === 'target');

/** 검토를 마친 문서에서 돌려줄 꾸러미를 만든다. */
export function makeResponse(request: Bundle, doc: XmlDocument, from: string, now: string): Bundle {
  const { tei: _tei, schemaTable: _table, guide: _guide, ...rest } = request;
  const ids = request.units.filter((u) => u.role === 'target').map((u) => u.id);
  return {
    ...rest,
    kind: 'response',
    from,
    created: now,
    annotations: toAnnotations(sharedMarks(doc, ids), linesOf(request.units), from, now),
  };
}

export const writeBundle = (bundle: Bundle): string => `${JSON.stringify(bundle, null, 2)}\n`;

export type BundleFile =
  { readonly ok: true; readonly bundle: Bundle } | { readonly ok: false; readonly message: string };

/** 검토 꾸러미인지만 빨리 본다. 파일을 어느 화면으로 보낼지 정하는 데 쓴다. */
export const looksLikeBundle = (text: string): boolean =>
  /^\s*\{/.test(text) && text.includes(`"${FORMAT}"`);

export function readBundle(text: string): BundleFile {
  const no = (message: string): BundleFile => ({ ok: false, message });
  let value: unknown;
  try {
    value = JSON.parse(text.replace(/^\uFEFF/, ''));
  } catch {
    return no('파일이 온전하지 않습니다. 짝에게 파일을 다시 보내 달라고 해 주세요.');
  }
  const b = value as Partial<Record<keyof Bundle, unknown>> | null;
  if (typeof b !== 'object' || b === null || b.format !== FORMAT)
    return no('검토 꾸러미가 아닌 파일입니다.');
  if (typeof b.version !== 'number' || b.version > VERSION) {
    return no(
      '더 새로운 판의 앱에서 만든 꾸러미입니다. 이 페이지를 새로 고쳐 새 판으로 열어 주세요.',
    );
  }
  const text_ = (v: unknown) => (typeof v === 'string' ? v : '');
  const broken = '꾸러미의 내용이 빠져 있습니다. 짝에게 파일을 다시 만들어 달라고 해 주세요.';
  const units: BundleUnit[] = [];
  for (const u of Array.isArray(b.units) ? (b.units as Partial<BundleUnit>[]) : []) {
    if (!u || typeof u.id !== 'string' || !Array.isArray(u.lines)) return no(broken);
    const lines = (u.lines as readonly Partial<BundleLine>[]).map((l) => ({
      id: text_(l?.id),
      text: text_(l?.text),
    }));
    units.push({
      id: u.id,
      label: text_(u.label),
      role: u.role === 'target' ? 'target' : 'context',
      lines,
    });
  }
  const kind = b.kind === 'response' ? 'response' : b.kind === 'request' ? 'request' : undefined;
  if (!kind || !text_(b.id) || !units.some((u) => u.role === 'target')) return no(broken);
  const mode = b.mode === 'open' ? 'open' : 'blind';
  const about = b.document as { title?: unknown; section?: unknown } | undefined;
  const review = b.review as Partial<Record<keyof Assessment, unknown>> | undefined;
  const guide = b.guide as Partial<NonNullable<Bundle['guide']>> | undefined;
  const bundle: Bundle = {
    format: FORMAT,
    version: b.version,
    id: text_(b.id),
    kind,
    mode,
    created: text_(b.created),
    from: text_(b.from),
    document: {
      title: text_(about?.title),
      ...(text_(about?.section) ? { section: text_(about?.section) } : {}),
    },
    units,
    ...(kind === 'request' ? { tei: text_(b.tei), schemaTable: text_(b.schemaTable) } : {}),
    ...(guide && text_(guide.text)
      ? { guide: { name: text_(guide.name), text: text_(guide.text) } }
      : {}),
    ...(mode === 'open' && review
      ? {
          review: {
            agreed: Number(review.agreed) || 0,
            total: Number(review.total) || 0,
            unclear: text_(review.unclear),
          },
        }
      : {}),
    ...(kind === 'response' || mode === 'open'
      ? { annotations: Array.isArray(b.annotations) ? (b.annotations as unknown[]) : [] }
      : {}),
  };
  if (kind === 'request' && !openRequest(bundle)) return no(broken);
  return { ok: true, bundle };
}

/** 꾸러미의 대목을 문서로 연다. 적힌 본문과 다르면 열지 않는다(자리가 어긋난다). */
export function openRequest(bundle: Bundle): XmlDocument | undefined {
  const doc = parseXml(bundle.tei ?? '');
  if (!doc) return undefined;
  const lines = new Map(unitsOf(doc).map((u) => [getAttr(u.el, 'xml:id') ?? '', u.text]));
  const same = bundle.units.every((u) => u.lines.every((l) => lines.get(l.id) === l.text));
  return same ? doc : undefined;
}
