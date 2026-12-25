import { useCallback, useEffect, useState } from 'react';
import { unitAround } from '../core/schema-table/marks.ts';
import type { XmlDocument } from '../core/xml/tree.ts';
import type { Aim } from './marking.ts';
import type { Picked } from './Reader.tsx';

/** 고른 구간과, 메뉴가 뜰 자리. */
export interface Picking {
  readonly ranges: readonly Picked[];
  readonly at: DOMRect;
}

/** "다른 단위를 가리킴": 본문에서 단위 하나를 누르기를 기다린다. Esc로 그만둔다. */
export function useAim(doc: XmlDocument): {
  aiming: boolean;
  aim: Aim;
  hit: (key: number) => void;
  cancel: () => void;
} {
  const [waiting, setWaiting] = useState<{ done: (key: number) => void }>();
  const cancel = useCallback(() => setWaiting(undefined), []);
  const aiming = waiting !== undefined;
  useEffect(() => {
    if (!aiming) return;
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cancel();
    };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [aiming, cancel]);
  return {
    aiming,
    aim: (done) => setWaiting({ done }),
    hit: (key) => {
      const unit = unitAround(doc, key);
      if (!unit || !waiting) return;
      setWaiting(undefined);
      waiting.done(unit.key);
    },
    cancel,
  };
}
