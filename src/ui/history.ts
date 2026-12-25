import type { XmlDocument } from '../core/xml/tree.ts';

/** 열린 문서와 되돌리기. */
export interface OpenDocument {
  /** 문서마다 다른 번호. 다른 문서를 열면 편집 화면을 새로 만든다. */
  readonly id: string;
  readonly doc: XmlDocument;
  readonly name: string;
  readonly handle: FileSystemFileHandle | undefined;
  readonly past: readonly XmlDocument[];
  readonly future: readonly XmlDocument[];
  /** 마지막으로 저장한(또는 연) 상태. 새로 만든 문서는 null. */
  readonly saved: XmlDocument | null;
  readonly converted: number | undefined;
  /** 구조를 나누는 연습으로 열었다. */
  readonly structure?: boolean;
}
export type Action =
  | { readonly type: 'open'; readonly document: OpenDocument }
  | { readonly type: 'edit'; readonly doc: XmlDocument }
  | { readonly type: 'undo' }
  | { readonly type: 'redo' }
  | {
      readonly type: 'saved';
      readonly doc: XmlDocument;
      readonly name: string;
      readonly handle: FileSystemFileHandle | undefined;
    }
  | { readonly type: 'close' };

const LIMIT = 200;

export function reduce(state: OpenDocument | null, action: Action): OpenDocument | null {
  if (action.type === 'open') return action.document;
  if (action.type === 'close' || !state) return null;
  switch (action.type) {
    case 'edit':
      return action.doc === state.doc
        ? state
        : { ...state, doc: action.doc, past: [...state.past, state.doc].slice(-LIMIT), future: [] };
    case 'undo': {
      const doc = state.past.at(-1);
      return doc
        ? { ...state, doc, past: state.past.slice(0, -1), future: [state.doc, ...state.future] }
        : state;
    }
    case 'redo': {
      const [doc, ...future] = state.future;
      return doc ? { ...state, doc, past: [...state.past, state.doc], future } : state;
    }
    case 'saved':
      return { ...state, saved: action.doc, name: action.name, handle: action.handle };
  }
}
