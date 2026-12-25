/** 표시 ↔ W3C 웹 주석. 형식 명세는 docs/형식/검토꾸러미.md. */
import { markSpan, marksOf, marksOn, setAttribute, setUnitValue } from '../schema-table/marks.ts';
import { declaredValues } from '../schema-table/ana.ts';
import type { AttributeKind } from '../schema-table/table.ts';
import { isUnitElement } from '../tei/elements.ts';
import { memoOf } from '../tei/tagging.ts';
import { fullText, plainText, unitsOf } from '../tei/units.ts';
import {
  descendants,
  findElement,
  getAttr,
  isElement,
  type XmlDocument,
  type XmlElement,
} from '../xml/tree.ts';

/** 문서의 번호(key)에 매이지 않는 표시 한 건. 두 사람의 것을 이것으로 견준다. */
export interface SharedMark {
  /** 표시가 놓인 줄(구절) 또는 단위(발언 전체)의 번호표. */
  readonly source: string;
  /** 단위 전체에 붙은 것이면 없다. 코드 포인트, 0부터, 끝은 포함하지 않는다. */
  readonly range?: { readonly start: number; readonly end: number };
  readonly quote: string;
  readonly element: string;
  readonly kind: AttributeKind;
  readonly type?: string;
  readonly subtype?: string;
  readonly target?: string;
  readonly cert?: string;
  readonly memo?: string;
}
const CONTEXT = 'http://www.w3.org/ns/anno.jsonld';
const AROUND = 16;

const length = (s: string) => Array.from(s).length;

/** 줄 안의 태그마다 시작 자리(UTF-16). 각주는 스스로 한 줄이므로 들어가지 않는다. */
function* placed(el: XmlElement, base = 0): Generator<{ el: XmlElement; at: number }> {
  let at = base;
  for (const child of el.children) {
    if (isElement(child) && child.name !== 'note') {
      yield { el: child, at };
      yield* placed(child, at);
    }
    at += plainText(child).length;
  }
}

/** 이 단위들에 붙은 표시. 단위와 줄에는 번호표가 있어야 한다(bundle.ts의 withIds). */
export function sharedMarks(doc: XmlDocument, unitIds: readonly string[]): SharedMark[] {
  const declared = declaredValues(doc);
  const known = new Set(marksOf(doc).map((m) => m.key));
  const out: SharedMark[] = [];
  const share = (el: XmlElement, source: string, quote: string, start?: number) => {
    for (const m of marksOn(el, declared)) {
      const memo = memoOf(doc, el.key);
      out.push({
        source,
        ...(start === undefined ? {} : { range: { start, end: start + length(quote) } }),
        quote,
        element: m.element,
        kind: m.kind,
        ...(m.type ? { type: m.type } : {}),
        ...(m.subtype ? { subtype: m.subtype } : {}),
        ...(m.target ? { target: m.target } : {}),
        ...(m.cert ? { cert: m.cert } : {}),
        ...(memo ? { memo: fullText(memo) } : {}),
      });
    }
  };
  for (const unit of descendants(doc.root)) {
    const unitId = getAttr(unit, 'xml:id');
    if (!unitId || !unitIds.includes(unitId)) continue;
    for (const el of descendants(unit)) {
      const id = getAttr(el, 'xml:id');
      if (id && isUnitElement(el.name)) share(el, id, '');
    }
    for (const line of unitsOf(doc)) {
      const id = getAttr(line.el, 'xml:id');
      if (!id || !findElement(unit, line.el.key)) continue;
      for (const { el, at } of placed(line.el))
        if (known.has(el.key)) share(el, id, plainText(el), length(line.text.slice(0, at)));
    }
  }
  return out;
}

export interface Lines {
  /** 줄의 번호표 → 본문. */
  readonly get: (id: string) => string | undefined;
}

export function toAnnotations(
  marks: readonly SharedMark[],
  lines: Lines,
  creator: string,
  created: string,
): object[] {
  return marks.map((m) => {
    const points = Array.from(lines.get(m.source) ?? '');
    const { start = 0, end = 0 } = m.range ?? {};
    return {
      '@context': CONTEXT,
      type: 'Annotation',
      motivation: 'classifying',
      ...(creator ? { creator: { type: 'Person', name: creator } } : {}),
      created,
      body: [
        {
          type: 'TextualBody',
          purpose: 'tagging',
          value: [m.type ?? m.element, m.subtype].filter(Boolean).join('/'),
          tei: {
            element: m.element,
            kind: m.kind,
            ...(m.type ? { type: m.type } : {}),
            ...(m.subtype ? { subtype: m.subtype } : {}),
            ...(m.target ? { corresp: `#${m.target}` } : {}),
            ...(m.cert ? { cert: m.cert } : {}),
          },
        },
        ...(m.memo ? [{ type: 'TextualBody', purpose: 'commenting', value: m.memo }] : []),
      ],
      target: m.range
        ? {
            source: m.source,
            selector: [
              { type: 'TextPositionSelector', start, end },
              {
                type: 'TextQuoteSelector',
                exact: m.quote,
                prefix: points.slice(Math.max(0, start - AROUND), start).join(''),
                suffix: points.slice(end, end + AROUND).join(''),
              },
            ],
          }
        : { source: m.source },
    };
  });
}

type Json = Record<string, unknown>;
const object = (v: unknown): Json | undefined =>
  typeof v === 'object' && v !== null && !Array.isArray(v) ? (v as Json) : undefined;
const list = (v: unknown): Json[] =>
  (Array.isArray(v) ? (v as unknown[]) : [v]).map(object).filter((x) => x !== undefined);
const str = (v: unknown): string => (typeof v === 'string' ? v.normalize('NFC') : '');

/** 웹 주석 → 표시. 자리가 본문과 맞지 않는 것은 버리고 수를 알린다. */
export function fromAnnotations(
  annotations: readonly unknown[],
  lines: Lines,
): { readonly marks: SharedMark[]; readonly skipped: number } {
  const marks: SharedMark[] = [];
  for (const a of annotations.map(object)) {
    const body = list(a?.body);
    const tei = object(body.find((b) => b.purpose === 'tagging')?.tei);
    const target = object(a?.target);
    const source = str(target?.source);
    const element = str(tei?.element);
    if (!tei || !element || !source) continue;
    const at = list(target?.selector).find((s) => s.type === 'TextPositionSelector');
    const points = Array.from(lines.get(source) ?? '');
    const start = Number(at?.start);
    const end = Number(at?.end);
    if (at && !(Number.isInteger(start) && Number.isInteger(end) && start >= 0 && start < end))
      continue;
    if (at ? end > points.length || isUnitElement(element) : !isUnitElement(element)) continue;
    const quote = at ? points.slice(start, end).join('') : '';
    const written = str(list(target?.selector).find((s) => s.type === 'TextQuoteSelector')?.exact);
    if (at && written && written !== quote.normalize('NFC')) continue;
    const memo = str(body.find((b) => b.purpose === 'commenting')?.value);
    const corresp = str(tei.corresp).replace(/^#/, '');
    marks.push({
      source,
      ...(at ? { range: { start, end } } : {}),
      quote,
      element,
      kind: tei.kind === 'pointer' ? 'pointer' : 'values',
      ...(str(tei.type) ? { type: str(tei.type) } : {}),
      ...(str(tei.subtype) ? { subtype: str(tei.subtype) } : {}),
      ...(corresp ? { target: corresp } : {}),
      ...(str(tei.cert) ? { cert: str(tei.cert) } : {}),
      ...(memo ? { memo } : {}),
    });
  }
  return { marks, skipped: annotations.length - marks.length };
}

/** 표시를 문서에 입힌다. keys[i]는 marks[i]가 붙은 요소의 번호(입히지 못했으면 undefined). */
export function applyMarks(
  start: XmlDocument,
  marks: readonly SharedMark[],
): { readonly doc: XmlDocument; readonly keys: readonly (number | undefined)[] } {
  let doc = start;
  const keys: (number | undefined)[] = marks.map(() => undefined);
  const size = (m: SharedMark) => (m.range ? m.range.end - m.range.start : Infinity);
  const find = (id: string) =>
    [...descendants(doc.root)].find((el) => getAttr(el, 'xml:id') === id);
  // 바깥 것부터 붙이면 안쪽 것은 늘 그 안으로 들어간다. 같은 크기이면 적힌 차례(바깥부터)를 따른다.
  const order = marks.map((m, i) => ({ m, i })).sort((a, b) => size(b.m) - size(a.m) || a.i - b.i);
  for (const { m, i } of order) {
    const el = find(m.source);
    if (!el) continue;
    if (!m.range) {
      if (m.kind === 'pointer') doc = setAttribute(doc, el.key, 'corresp', `#${m.target ?? ''}`);
      else if (m.type) {
        doc = setUnitValue(doc, el.key, undefined, {
          type: m.type,
          ...(m.subtype ? { subtype: m.subtype } : {}),
        });
      }
      if (m.cert) doc = setAttribute(doc, el.key, 'cert', m.cert);
      keys[i] = el.key;
      continue;
    }
    const line = unitsOf(doc).find((u) => u.el.key === el.key);
    if (!line) continue;
    const points = Array.from(line.text);
    const result = markSpan(doc, {
      element: m.element,
      type: m.type,
      subtype: m.subtype,
      target: m.target,
      cert: m.cert,
      unitKey: el.key,
      start: points.slice(0, m.range.start).join('').length,
      end: points.slice(0, m.range.end).join('').length,
      memo: m.memo ?? '',
    });
    if (!result.ok) continue;
    doc = result.doc;
    keys[i] = result.key;
  }
  return { doc, keys };
}
