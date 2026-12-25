/** 개요: 문서의 나무를 폴더 목록처럼. 본문을 읽지 않아도 단위의 종류와 차례, 화자가 보인다. */
import { elementLabel } from '../tei/elements.ts';
import { fullText, isFootnote, plainText, textElement, unitText } from '../tei/units.ts';
import { isBlockContainer, isRest } from '../xml/blocks.ts';
import { childElement, descendants, getAttr, isElement } from '../xml/tree.ts';
import type { XmlDocument, XmlElement } from '../xml/tree.ts';
import { flat, isDivision, isWhole } from './blocks.ts';
import { divisionKind } from './kinds.ts';
import { peopleOf, type Person } from './people.ts';
import { speakerName } from './speaker.ts';

export interface OutlineNode {
  readonly key: number;
  readonly label: string;
  readonly element: string;
  readonly n: string | undefined;
  /** 화자의 이름이나 절의 제목. */
  readonly detail: string;
  /** 본문의 첫머리. 본문을 가린 개요에서는 보이지 않는다. */
  readonly excerpt: string;
  readonly state: 'unit' | 'leaf' | 'rest';
  readonly children: readonly OutlineNode[];
}

const DIVISION_LABELS = { saying: '조목', section: '절', gloss: '주석 단위', group: '묶음' };

/** 읽는 화면과 개요에서 단위를 부르는 이름. */
export function nameOf(
  el: XmlElement,
  people: readonly Person[],
): { label: string; detail: string } {
  if (el.name === 'sp') {
    const who = getAttr(el, 'who');
    const speaker = childElement(el, 'speaker');
    const known = people.find((p) => `#${p.id}` === who)?.name;
    return { label: '발언', detail: known ?? (speaker ? speakerName(plainText(speaker)) : '') };
  }
  if (isDivision(el)) {
    const kind = divisionKind(el);
    const head = childElement(el, 'head');
    return {
      label: kind === 'named' ? (getAttr(el, 'type') ?? '') : DIVISION_LABELS[kind],
      detail: head ? plainText(head).trim() : '',
    };
  }
  if (isFootnote(el)) return { label: '각주', detail: '' };
  if (el.name === 'quote') return { label: '본문 구절', detail: '' };
  return { label: elementLabel(el.name) ?? el.name, detail: '' };
}

const short = (value: string) => {
  const s = value.replace(/\s+/g, ' ').trim();
  return s.length > 30 ? `${s.slice(0, 30)}…` : s;
};

export function outlineOf(doc: XmlDocument): readonly OutlineNode[] {
  const people = peopleOf(doc);
  const visit = (el: XmlElement): OutlineNode[] => {
    if (isWhole(doc, el) || ['text', 'body', 'front', 'back'].includes(el.name)) return inside(el);
    const box = isBlockContainer(el) && el.children.length > 0;
    const { label, detail } = nameOf(el, people);
    const base = { key: el.key, element: el.name, n: getAttr(el, 'n') };
    if (isRest(el)) {
      return [
        {
          ...base,
          label: '아직 나누지 않은 대목',
          detail: '',
          excerpt: '',
          state: 'rest',
          children: inside(el),
        },
      ];
    }
    if (box) {
      return [
        {
          ...base,
          label,
          detail,
          excerpt: short(bodyText(el)),
          state: 'unit',
          children: inside(el),
        },
      ];
    }
    const notes = [...descendants(el)].filter((x) => x !== el && isFootnote(x));
    return [
      {
        ...base,
        label,
        detail: el.name === 'head' ? unitText(el).trim() : '',
        excerpt: el.name === 'head' ? '' : short(unitText(el)),
        state: 'leaf',
        children: notes.map((note) => ({
          key: note.key,
          label: '각주',
          element: 'note',
          n: undefined,
          detail: '',
          excerpt: short(unitText(note)),
          state: 'leaf',
          children: [],
        })),
      },
    ];
  };
  // 화자 이름은 발언의 이름표에 이미 나온다.
  const inside = (el: XmlElement): OutlineNode[] =>
    el.children.flatMap((c) => (isElement(c) && c.name !== 'speaker' ? visit(c) : []));
  const text = textElement(doc);
  return text ? visit(text) : [];
}

const bodyText = (el: XmlElement): string =>
  flat(el.children)
    .filter((c) => isElement(c) && !['speaker', 'head'].includes(c.name))
    .map((c) => (isElement(c) && c.name === 'note' ? fullText(c) : plainText(c)))
    .join(' ');

export interface OutlineSummary {
  /** 단위의 이름 → 수. 가장 바깥부터 만나는 차례. */
  readonly counts: readonly (readonly [string, number])[];
  readonly speakers: number;
  /** 아직 어느 단위에도 들지 않은 줄의 수. */
  readonly left: number;
}

export function summarize(nodes: readonly OutlineNode[]): OutlineSummary {
  const counts = new Map<string, number>();
  const speakers = new Set<string>();
  let left = 0;
  const visit = (list: readonly OutlineNode[], inUnit: boolean) => {
    for (const node of list) {
      if (node.state === 'unit') {
        counts.set(node.label, (counts.get(node.label) ?? 0) + 1);
        if (node.element === 'sp' && node.detail) speakers.add(node.detail);
      } else if (node.state === 'leaf' && !inUnit && node.element !== 'head') left++;
      visit(node.children, inUnit || node.state !== 'rest');
    }
  };
  visit(nodes, false);
  return { counts: [...counts], speakers: speakers.size, left };
}
