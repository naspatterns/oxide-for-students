/** 고른 구간마다 태그를 붙이고, 앞서 붙인 태그와 엇갈리면 어떻게 할지 묻는다. 두 태그 메뉴가 함께 쓴다. */
import { useState, type ReactNode } from 'react';
import { removeTag, type TagResult } from '../core/tei/tagging.ts';
import { findElement, type XmlDocument, type XmlElement } from '../core/xml/tree.ts';
import { CrossingQuestion } from './Crossing.tsx';
import type { Picked } from './Reader.tsx';

interface Options {
  readonly doc: XmlDocument;
  readonly picked: readonly Picked[];
  readonly onPick: (ranges: readonly Picked[]) => void;
  readonly onDone: (doc: XmlDocument, key: number) => void;
  readonly onClose: () => void;
}
/** 고른 구간 하나에 태그를 붙이는 일. */
type Add = (doc: XmlDocument, range: Picked, index: number) => TagResult;

export function useAttach({ doc, picked, onPick, onDone, onClose }: Options): {
  attach: (add: Add, start?: XmlDocument) => void;
  question: ReactNode;
} {
  const [crossing, setCrossing] = useState<{
    other: XmlElement;
    index: number;
    start: number;
    end: number;
    add: Add;
  }>();
  const attach = (add: Add, start = doc) => {
    let next = start;
    let key = -1;
    for (const [index, p] of picked.entries()) {
      const r = add(next, p, index);
      if (r.ok) {
        next = r.doc;
        if (key < 0) key = r.key;
      } else if (r.reason === 'crossing') {
        setCrossing({ other: r.other, index, ...r.range, add });
        return;
      }
    }
    if (key >= 0) onDone(next, key);
    else onClose();
  };
  const adjust = (change: (p: Picked) => Picked) => {
    onPick(picked.map((p, i) => (i === crossing?.index ? change(p) : p)));
    setCrossing(undefined);
  };
  return {
    attach,
    question: crossing && (
      <CrossingQuestion
        picked={picked[crossing.index]}
        unit={findElement(doc.root, picked[crossing.index]?.unitKey ?? -1)}
        crossing={crossing}
        onWiden={(start, end) => adjust((p) => ({ ...p, start, end }))}
        onReplace={() => {
          setCrossing(undefined);
          attach(crossing.add, removeTag(doc, crossing.other.key));
        }}
        onCancel={onClose}
      />
    ),
  };
}
