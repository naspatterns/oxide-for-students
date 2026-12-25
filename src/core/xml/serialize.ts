/** 정해진 한 가지 모양으로 저장한다. 규칙은 docs/형식/TEI_저장모양.md. */
import { isBlockContainer, isRest } from './blocks.ts';
import type { Attr, XmlDocument, XmlElement, XmlNode } from './tree.ts';

export interface NodeSpan {
  /** 여는 태그(또는 글자)의 시작. UTF-16 순번. */
  readonly start: number;
  /** 여는 태그의 끝. */
  readonly openEnd: number;
  /** 닫는 태그까지의 끝. */
  readonly end: number;
}
export interface Serialized {
  readonly text: string;
  /** 마디의 key → 저장된 글에서의 자리. */
  readonly spans: ReadonlyMap<number, NodeSpan>;
}

const ATTR_ORDER = [
  'xmlns',
  'xml:id',
  'n',
  'type',
  'subtype',
  'ana',
  'who',
  'ref',
  'corresp',
  'target',
  'cert',
];

function sortAttrs(attrs: readonly Attr[]): Attr[] {
  const rank = (name: string) => {
    const i = ATTR_ORDER.indexOf(name);
    if (i >= 0) return i;
    return name.startsWith('xmlns:') ? 0.5 : ATTR_ORDER.length;
  };
  return [...attrs].sort(
    (a, b) => rank(a.name) - rank(b.name) || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0),
  );
}

const escapeText = (s: string) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('\r', '&#13;');

const escapeAttr = (s: string) =>
  escapeText(s).replaceAll('"', '&quot;').replaceAll('\n', '&#10;').replaceAll('\t', '&#9;');

export function serialize(doc: XmlDocument): Serialized {
  const spans = new Map<number, NodeSpan>();
  let out = '<?xml version="1.0" encoding="UTF-8"?>\n';

  const leaf = (node: XmlNode, value: string) => {
    const start = out.length;
    out += value;
    spans.set(node.key, { start, openEnd: out.length, end: out.length });
  };

  // inBlock: 조상이 모두 줄로 나누어 적는 요소일 때만 줄을 나눈다. 문단 안의 빈칸은 본문이다.
  const write = (node: XmlNode, indent: string, inBlock: boolean): void => {
    if (node.kind === 'text') return leaf(node, escapeText(node.text));
    if (node.kind === 'comment') return leaf(node, `<!--${node.text}-->`);
    if (node.kind === 'pi') return leaf(node, `<?${node.target}${node.data && ' '}${node.data}?>`);
    writeElement(node, indent, inBlock);
  };

  const writeElement = (el: XmlElement, indent: string, inBlock: boolean): void => {
    const start = out.length;
    const attrs = sortAttrs(el.attrs).map((a) => ` ${a.name}="${escapeAttr(a.value)}"`);
    out += `<${el.name}${attrs.join('')}`;
    const block = inBlock && isBlockContainer(el);
    const children = block ? el.children.filter((c) => c.kind !== 'text') : el.children;
    if (children.length === 0) {
      out += '/>';
      spans.set(el.key, { start, openEnd: out.length, end: out.length });
      return;
    }
    out += '>';
    const openEnd = out.length;
    // 임시 묶음은 안쪽을 더 들여 쓰지 않는다. 손대지 않은 문단의 줄이 변경 내용에 나타나지 않게 한다.
    const inner = isRest(el) ? indent : `${indent}  `;
    for (const child of children) {
      if (block) out += `\n${inner}`;
      write(child, inner, block);
    }
    if (block) out += `\n${indent}`;
    out += `</${el.name}>`;
    spans.set(el.key, { start, openEnd, end: out.length });
  };

  for (const node of [...doc.prolog, doc.root, ...doc.epilog]) {
    write(node, '', true);
    out += '\n';
  }
  return { text: out, spans };
}

/** 줄과 칸(1부터, 칸은 UTF-16) → 글자 순번(0부터). */
export function offsetOf(source: string, line: number, column: number): number {
  let start = 0;
  for (let i = 1; i < line; i++) {
    const next = source.indexOf('\n', start);
    if (next < 0) return source.length;
    start = next + 1;
  }
  return Math.min(start + column - 1, source.length);
}

export const lineOf = (source: string, offset: number): number =>
  source.slice(0, offset).split('\n').length;

/** 이 자리를 감싸는 가장 안쪽 마디의 key. */
export function nodeAt(spans: Serialized['spans'], offset: number): number | undefined {
  let best: { key: number; size: number } | undefined;
  for (const [key, span] of spans) {
    if (offset < span.start || offset >= span.end) continue;
    const size = span.end - span.start;
    if (!best || size <= best.size) best = { key, size };
  }
  return best?.key;
}
