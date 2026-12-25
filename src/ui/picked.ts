import { unitText } from '../core/tei/units.ts';
import { findElement, type XmlDocument } from '../core/xml/tree.ts';
import type { Picked } from './Reader.tsx';

/** 고른 글. 여러 문단이면 빗금으로 잇는다. */
export const pickedWords = (doc: XmlDocument, picked: readonly Picked[]): string =>
  picked
    .map((p) => {
      const unit = findElement(doc.root, p.unitKey);
      return unit ? unitText(unit).slice(p.start, p.end).trim() : '';
    })
    .join(' / ');
