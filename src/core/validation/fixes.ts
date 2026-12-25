/** 오류를 꺾쇠 없이 고치는 길. 무엇이 맞는지는 학생이 고른다. */
import { cleanValue, isInlineTag } from '../tei/elements.ts';
import { memoOf, removeTag } from '../tei/tagging.ts';
import { fullText, unitsOf } from '../tei/units.ts';
import {
  element,
  findElement,
  getAttr,
  isBlank,
  isElement,
  mergeText,
  pathTo,
  replaceNode,
  text,
  updateElement,
  withAttr,
  withChildren,
  withRoot,
  type XmlDocument,
  type XmlElement,
  type XmlNode,
} from '../xml/tree.ts';
import type { Explained } from './explain.ts';

export interface Fix {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly apply: (doc: XmlDocument) => XmlDocument;
}

export function fixesFor(doc: XmlDocument, e: Explained): Fix[] {
  const key = e.nodeKey;
  const el = key === undefined ? undefined : findElement(doc.root, key);
  if (!el) return [];
  const p = e.problem;
  switch (p.kind) {
    case 'misplaced':
      if (el.name !== p.name) return [];
      return isInlineTag(el.name) ? placeFixes(doc, el) : divFixes(doc, el);
    case 'stray-text': {
      const box = [...pathTo(doc.root, el.key)].reverse().find((n) => isElement(n, p.parent));
      return isElement(box) ? [strayTextFix(box)] : [];
    }
    case 'unknown-element':
      return [
        {
          id: 'to-seg',
          label: `<seg type="${cleanValue(el.name)}">로 바꾸기`,
          description: '내가 지은 이름을 type 값으로 옮기고 요소는 TEI의 seg를 씁니다.',
          apply: (d) =>
            withRoot(
              d,
              updateElement(d.root, el.key, (x) =>
                withAttr({ ...x, name: 'seg' }, 'type', getAttr(x, 'type') ?? cleanValue(x.name)),
              ),
            ),
        },
        unwrapFix(el),
      ];
    case 'attribute':
      return [
        {
          id: 'drop-attribute',
          label: `${p.attribute} 속성 빼기`,
          description: '요소와 본문은 그대로 두고 이 속성만 뺍니다.',
          apply: (d) => editAttr(d, el.key, p.attribute, undefined),
        },
      ];
    case 'value': {
      const joined = cleanValue(p.value);
      const fixes: Fix[] = [];
      if (joined !== p.value && joined !== '' && !p.allowed) {
        fixes.push({
          id: 'join-value',
          label: `“${joined}”으로 붙여 적기`,
          description: '값에서 빈칸을 없앱니다.',
          apply: (d) => editAttr(d, el.key, p.attribute, joined),
        });
      }
      for (const value of p.allowed?.split(', ').filter((v) => !v.includes('…')) ?? []) {
        fixes.push({
          id: `value-${value}`,
          label: `“${value}”로 바꾸기`,
          description: `${p.attribute} 속성의 값을 바꿉니다.`,
          apply: (d) => editAttr(d, el.key, p.attribute, value),
        });
      }
      fixes.push({
        id: 'drop-attribute',
        label: `${p.attribute} 속성 빼기`,
        description: '요소와 본문은 그대로 두고 이 속성만 뺍니다.',
        apply: (d) => editAttr(d, el.key, p.attribute, undefined),
      });
      return fixes;
    }
    case 'duplicate-id':
      return [
        {
          id: 'drop-id',
          label: '이쪽의 번호표 빼기',
          description: '앞에 나온 번호표는 그대로 두고 이 요소의 것만 뺍니다.',
          apply: (d) => editAttr(d, el.key, 'xml:id', undefined),
        },
      ];
    default:
      return [];
  }
}

const editAttr = (doc: XmlDocument, key: number, name: string, value: string | undefined) =>
  withRoot(
    doc,
    updateElement(doc.root, key, (el) => withAttr(el, name, value)),
  );

const unwrapFix = (el: XmlElement): Fix => ({
  id: 'unwrap',
  label: '태그만 떼기',
  description: '글자는 그대로 두고 이 태그만 뗍니다.',
  apply: (d) => removeTag(d, el.key),
});

/** 문단 밖에 놓인 구간: 앞 문단·뒤 문단으로 옮기거나 새 문단으로 감싼다. */
function placeFixes(doc: XmlDocument, el: XmlElement): Fix[] {
  const parent = pathTo(doc.root, el.key).at(-2);
  // 문단이나 다른 구간 안에서 어긋난 것은 태그를 떼는 길만 있다.
  if (isElement(parent) && (isInlineTag(parent.name) || ['p', 'head'].includes(parent.name))) {
    return [unwrapFix(el)];
  }
  const units = unitsOf(doc).map((u) => u.el);
  const at = units.findIndex((u) => u.key === el.key);
  const before = units.slice(0, Math.max(at, 0)).findLast((u) => u.name === 'p');
  const after = units.slice(at + 1).find((u) => u.name === 'p');
  const memo = memoOf(doc, el.key);
  const moving = memo ? [el, memo] : [el];
  const name = (p: XmlElement) => {
    const n = getAttr(p, 'n');
    return n ? `${n}번 문단` : '문단';
  };
  const move = (d: XmlDocument, target: XmlElement, end: boolean) => {
    let root = d.root;
    for (const m of moving) root = replaceNode(root, m.key, () => []);
    root = updateElement(root, target.key, (p) =>
      withChildren(p, end ? join(p.children, moving) : join(moving, p.children)),
    );
    return withRoot(d, root);
  };
  const fixes: Fix[] = [];
  if (before) {
    fixes.push({
      id: 'into-previous',
      label: `앞의 ${name(before)} 안으로 옮기기`,
      description: '이 구간을 앞 문단의 맨 끝에 붙입니다.',
      apply: (d) => move(d, before, true),
    });
  }
  if (after) {
    fixes.push({
      id: 'into-next',
      label: `뒤의 ${name(after)} 안으로 옮기기`,
      description: '이 구간을 뒤 문단의 맨 앞에 붙입니다.',
      apply: (d) => move(d, after, false),
    });
  }
  fixes.push({
    id: 'own-paragraph',
    label: '새 문단으로 감싸기',
    description: '이 구간만 담은 문단 <p>를 만듭니다.',
    apply: (d) => {
      let root = memo ? replaceNode(d.root, memo.key, () => []) : d.root;
      root = replaceNode(root, el.key, () => [element('p', {}, moving)]);
      return withDiv(withRoot(d, root), el.key);
    },
  });
  return fixes;
}

/** 묶음(div) 뒤에 이어질 수 없는 문단은 앞의 묶음 안으로 넣거나 새 묶음으로 감싼다. */
function divFixes(doc: XmlDocument, el: XmlElement): Fix[] {
  const parent = pathTo(doc.root, el.key).at(-2);
  if (!isElement(parent) || !['body', 'div'].includes(parent.name)) return [];
  const at = parent.children.findIndex((c) => c.key === el.key);
  const previous = parent.children[at - 1];
  if (!isElement(previous, 'div')) return [];
  return [
    {
      id: 'into-div',
      label: '앞의 묶음 안으로 옮기기',
      description: '이 문단을 바로 앞 묶음 <div>의 맨 끝에 둡니다.',
      apply: (d) => {
        const root = replaceNode(d.root, el.key, () => []);
        return withRoot(
          d,
          updateElement(root, previous.key, (x) => withChildren(x, [...x.children, el])),
        );
      },
    },
    {
      id: 'own-div',
      label: '새 묶음으로 감싸기',
      description: '이 문단만 담은 묶음 <div>를 만듭니다.',
      apply: (d) =>
        withRoot(
          d,
          replaceNode(d.root, el.key, () => [element('div', {}, [el])]),
        ),
    },
  ];
}

/** 앞에 div가 있는 자리에 새로 만든 문단은 div로 한 번 더 감싸야 유효하다. */
function withDiv(doc: XmlDocument, innerKey: number): XmlDocument {
  const path = pathTo(doc.root, innerKey);
  const p = path.at(-2);
  const parent = path.at(-3);
  if (!isElement(p, 'p') || !isElement(parent)) return doc;
  const at = parent.children.findIndex((c) => c.key === p.key);
  if (!parent.children.slice(0, at).some((c) => isElement(c, 'div'))) return doc;
  return withRoot(
    doc,
    replaceNode(doc.root, p.key, () => [element('div', {}, [p])]),
  );
}

const strayTextFix = (box: XmlElement): Fix => ({
  id: 'wrap-text',
  label: '글자를 문단으로 감싸기',
  description: '밖에 놓인 글자를 모두 문단 <p>로 감쌉니다.',
  apply: (d) =>
    withRoot(
      d,
      updateElement(d.root, box.key, (x) =>
        withChildren(
          x,
          x.children.flatMap((c): XmlNode[] => {
            if (c.kind !== 'text') return [c];
            return isBlank(c.text) ? [] : [element('p', {}, [c.text.trim()])];
          }),
        ),
      ),
    ),
});

/** 이어 붙이는 곳에 빈칸이 없으면 하나 넣는다. */
function join(left: readonly XmlNode[], right: readonly XmlNode[]): XmlNode[] {
  const a = left.map(fullText).join('');
  const b = right.map(fullText).join('');
  const space = a !== '' && b !== '' && !/\s$/.test(a) && !/^\s/.test(b);
  return mergeText([...left, ...(space ? [text(' ')] : []), ...right]);
}
