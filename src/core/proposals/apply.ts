/** 받아들인 제안을 문서에 옮긴다. 본문의 글자는 바뀌지 않는다. */
import {
  changeSpan,
  markSpan,
  markUnit,
  marksOf,
  setAttribute,
  unitFor,
  type Mark,
} from '../schema-table/marks.ts';
import { choiceLabel, type Choice, type SchemaTable } from '../schema-table/table.ts';
import { certLabel } from '../schema-table/marks.ts';
import { dropUnusedCategories } from '../schema-table/ana.ts';
import { isUnitElement } from '../tei/elements.ts';
import { addTag, memoOf, removeTag } from '../tei/tagging.ts';
import { fullText, plainText, type Unit } from '../tei/units.ts';
import { findElement, isElement, type XmlDocument, type XmlElement } from '../xml/tree.ts';
import {
  choiceFor,
  linesById,
  placeOf,
  type Decision,
  type Proposal,
  type Range,
  type Result,
} from './proposal.ts';
import { credit, type Proposer } from './provenance.ts';

/** 고쳐서 받아들일 때 바꾼 것. 안 바꾼 칸은 제안 그대로다. */
export interface Change {
  readonly quote?: string;
  readonly range?: Range;
  readonly source?: string;
  readonly category?: string;
  readonly cert?: string;
}
export type Applied =
  | { readonly ok: true; readonly doc: XmlDocument; readonly key: number }
  | {
      readonly ok: false;
      readonly reason: 'crossing';
      readonly other: XmlElement;
    }
  | { readonly ok: false; readonly reason: 'place' | 'category' | 'gone' | 'unit' };

/** 이 줄에서 꼭 이 자리에 놓인 태그. 겹쳐 있으면 요소의 이름으로 가린다. */
export function tagAt(line: Unit, range: Range, element: string): XmlElement | undefined {
  const visit = (el: XmlElement, base: number): XmlElement | undefined => {
    let at = base;
    for (const c of el.children) {
      const size = plainText(c).length;
      if (isElement(c) && c.name !== 'note') {
        if (at === range.start && at + size === range.end && c.name === element) return c;
        const inside = visit(c, at);
        if (inside) return inside;
      }
      at += size;
    }
    return undefined;
  };
  return visit(line.el, 0);
}

/** 붙은 태그를 같은 줄의 다른 자리로 옮긴다. 속성과 메모는 그대로다. */
function move(doc: XmlDocument, line: Unit, el: XmlElement, range: Range): Applied {
  const memo = memoOf(doc, el.key);
  const attrs = Object.fromEntries(el.attrs.map((a) => [a.name, a.value]));
  const r = addTag(removeTag(doc, el.key), {
    element: el.name,
    unitKey: line.el.key,
    ...range,
    type: attrs.type ?? '',
    attrs,
    memo: memo ? fullText(memo) : '',
  });
  if (r.ok) return r;
  return r.reason === 'crossing'
    ? { ok: false, reason: 'crossing', other: r.other }
    : { ok: false, reason: 'place' };
}

/**
 * 제안을 문서에 옮긴다. replace를 켜면 엇갈린 표시를 떼고 붙인다.
 * 있던 표시의 범위나 범주만 다른 제안이면 새로 붙이지 않고 그것을 고친다.
 */
export function apply(
  doc: XmlDocument,
  table: SchemaTable,
  proposal: Proposal,
  by: Proposer,
  who: string,
  change: Change = {},
  replace = false,
): Applied {
  const p = {
    source: change.source ?? proposal.source,
    quote: change.quote ?? proposal.quote,
    range: change.range ?? proposal.range,
  };
  const place = placeOf(doc, p);
  if (!place) return { ok: false, reason: 'place' };
  const choice = choiceFor(table, change.category ?? proposal.category);
  if (!choice) return { ok: false, reason: 'category' };
  const cert = change.cert ?? proposal.cert;
  const done = (r: Applied): Applied => (r.ok ? { ...r, doc: credit(r.doc, r.key, by, who) } : r);

  if (isUnitElement(choice.row.element)) {
    const unit = unitFor(doc, place.line.el.key, choice.row.element);
    if (!unit) return { ok: false, reason: 'unit' };
    const next = markUnit(doc, unit.key, choice);
    return done({
      ok: true,
      doc: cert ? setAttribute(next, unit.key, 'cert', cert) : next,
      key: unit.key,
    });
  }

  if (proposal.about) {
    const line = linesById(doc).get(proposal.source) ?? place.line;
    const el = tagAt(line, proposal.about, proposal.about.element);
    if (!el) return { ok: false, reason: 'gone' };
    let next = doc;
    let key = el.key;
    const mark = marksOf(doc, el).find((m: Mark) => m.key === el.key);
    if (
      choice.row.element !== el.name ||
      choice.type !== mark?.type ||
      (choice.subtype !== undefined && choice.subtype !== mark?.subtype)
    ) {
      next = changeSpan(next, key, {
        element: choice.row.element,
        type: choice.type,
        subtype: choice.subtype,
        target: mark?.target,
        cert: mark?.cert,
      });
    }
    if (place.start !== proposal.about.start || place.end !== proposal.about.end) {
      const now = findElement(next.root, key);
      const lineNow = findElement(next.root, line.el.key);
      if (!now || !lineNow) return { ok: false, reason: 'gone' };
      const moved = move(next, { ...line, el: lineNow }, now, place);
      if (!moved.ok) return moved;
      next = moved.doc;
      key = moved.key;
    }
    if (change.cert !== undefined) next = setAttribute(next, key, 'cert', change.cert);
    return done({ ok: true, doc: next, key });
  }

  let from = doc;
  for (let guard = 0; guard < 50; guard++) {
    const r = markSpan(from, {
      element: choice.row.element,
      type: choice.type,
      subtype: choice.subtype,
      cert,
      unitKey: place.line.el.key,
      start: place.start,
      end: place.end,
    });
    if (r.ok) return done(r);
    if (r.reason !== 'crossing') return { ok: false, reason: 'place' };
    if (!replace) return { ok: false, reason: 'crossing', other: r.other };
    from = removeTag(from, r.other.key);
  }
  return { ok: false, reason: 'place' };
}

/** 고친 내용을 기록에 남길 말. 실제로 바뀐 칸만 적는다. */
export function changedWords(p: Proposal, change: Change, table: SchemaTable): string {
  const label = (c: Choice | undefined, name: string) => (c ? choiceLabel(c) : name);
  const before = label(choiceFor(table, p.category), p.category);
  const after = change.category && label(choiceFor(table, change.category), change.category);
  return [
    change.quote !== undefined && change.quote !== p.quote ? `구절: ${change.quote}` : '',
    after && after !== before ? `범주: ${after}` : '',
    change.cert !== undefined && change.cert !== p.cert
      ? `확신: ${certLabel(change.cert || undefined) ?? '적지 않음'}`
      : '',
  ]
    .filter(Boolean)
    .join(' / ');
}

/**
 * 정한 것을 다시 카드로 돌린다. 이 제안으로 새로 붙은 표시가 있으면 함께 뗀다.
 * 있던 표시를 고친 것은 무엇이 앞의 모습이었는지 알 수 없어 되돌리기로만 물린다(undefined).
 */
export function reopen(
  doc: XmlDocument,
  p: Proposal,
): { readonly doc: XmlDocument; readonly change: Partial<Proposal> } | undefined {
  if (!p.decision) return undefined;
  const held = p.decision.result === '보류' || p.wasHeld;
  const change: Partial<Proposal> = { decision: undefined, ...(held ? { wasHeld: true } : {}) };
  if (p.decision.result === '받아들이지 않음') return { doc, change };
  const at = p.decision.at;
  const place = at && placeOf(doc, at);
  const el = place && tagAt(place.line, place, at.element);
  if (!el || p.about) return undefined;
  return { doc: dropUnusedCategories(removeTag(doc, el.key)), change };
}

/** 붙인 표시의 자리. 뒤에 다시 찾는 데 쓴다. */
export function whereIs(doc: XmlDocument, key: number): Decision['at'] {
  for (const [source, line] of linesById(doc)) {
    const visit = (el: XmlElement, base: number): Decision['at'] => {
      let at = base;
      for (const c of el.children) {
        const quote = plainText(c);
        if (isElement(c) && c.name !== 'note') {
          if (c.key === key)
            return { source, range: { start: at, end: at + quote.length }, quote, element: c.name };
          const inside = visit(c, at);
          if (inside) return inside;
        }
        at += quote.length;
      }
      return undefined;
    };
    const found = visit(line.el, 0);
    if (found) return found;
  }
  return undefined;
}

export const decide = (
  result: Result,
  reason = '',
  changed = '',
  at?: Decision['at'],
): Decision => ({
  result,
  reason: reason.replace(/\s+/g, ' ').trim(),
  changed,
  ...(at ? { at } : {}),
});
