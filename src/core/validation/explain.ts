/**
 * 오류 한 건을 한국어 세 줄로: 어디에서 / 무엇이 / 무엇을 기대하는가.
 * oXide 검증기가 진단과 함께 주는 자료(code, 이름, 기대하는 것의 온전한 목록)로 풀이한다.
 * 모르는 종류이면 지어내지 않고 oXide의 한국어 문장을 그대로 보인다.
 */
import { elementLabel } from '../tei/elements.ts';
import { fullText } from '../tei/units.ts';
import { lineOf, nodeAt, offsetOf, type Serialized } from '../xml/serialize.ts';
import { getAttr, isElement, pathTo, type XmlDocument, type XmlElement } from '../xml/tree.ts';
import type { Diagnostic, Finding } from './validate.ts';

interface Place {
  /** 이 자리에 올 수 있는 요소. 모르면 undefined. */
  readonly expected: readonly string[] | undefined;
}
export type Problem =
  | ({ readonly kind: 'misplaced'; readonly name: string; readonly parent: string } & Place)
  | ({ readonly kind: 'stray-text'; readonly parent: string } & Place)
  | { readonly kind: 'unknown-element'; readonly name: string }
  | {
      readonly kind: 'incomplete';
      readonly name: string;
      readonly missing: readonly (readonly string[])[];
    }
  | {
      readonly kind: 'attribute';
      readonly name: string;
      readonly attribute: string;
      readonly expected: readonly string[];
    }
  | {
      readonly kind: 'value';
      readonly name: string;
      readonly attribute: string;
      readonly value: string;
      readonly allowed: readonly string[];
      /** 목록에 없는 값도 받는다. */
      readonly open: boolean;
    }
  | {
      readonly kind: 'missing-attribute';
      readonly name: string;
      readonly missing: readonly (readonly string[])[];
    }
  | { readonly kind: 'duplicate-id'; readonly id: string }
  | { readonly kind: 'syntax' }
  | { readonly kind: 'other' };

export interface Explained {
  readonly diagnostic: Finding;
  readonly problem: Problem;
  /** 문제가 놓인 요소(문서를 읽을 수 있을 때). */
  readonly nodeKey: number | undefined;
  readonly where: string;
  readonly what: string;
  readonly expected: string;
}

export function classify(d: Diagnostic): Problem {
  const name = d.element ?? '';
  const parent = d.parent ?? '';
  switch (d.code) {
    case 'xml-syntax':
    case 'malformed-tag':
    case 'orphan-closing-tag':
    case 'unclosed-tag':
      return { kind: 'syntax' };
    case 'element-not-allowed':
    case 'element-not-allowed-yet':
      return { kind: 'misplaced', name, parent, expected: d.expectedElements };
    case 'text-not-allowed':
      return { kind: 'stray-text', parent: name, expected: d.expectedElements };
    case 'unknown-element':
      return { kind: 'unknown-element', name };
    case 'incomplete-content':
      return { kind: 'incomplete', name, missing: d.missingElements ?? [] };
    case 'attribute-not-allowed':
      return {
        kind: 'attribute',
        name,
        attribute: d.attribute ?? '',
        expected: d.expectedAttributes ?? [],
      };
    case 'invalid-attribute-value':
      return {
        kind: 'value',
        name,
        attribute: d.attribute ?? '',
        value: d.value ?? '',
        allowed: (d.allowedValues ?? []).filter((v) => v !== ''),
        open: d.allowedValuesOpen === true,
      };
    case 'missing-attribute':
      return { kind: 'missing-attribute', name, missing: d.missingAttributes ?? [] };
    case 'duplicate-id':
      return { kind: 'duplicate-id', id: d.value ?? '' };
    default:
      return { kind: 'other' };
  }
}

/** <seg> 요소(그 밖의 구간) */
const say = (name: string) => {
  const label = elementLabel(name);
  return `<${name}> 요소${label ? `(${label})` : ''}`;
};

const DIVISION = new Set(['body', 'div', 'front', 'back']);

/** 목록에서 학생이 아는 이름을 앞세우고, 많으면 나머지는 수만 적는다. 온전한 목록은 원문에 있다. */
function names(list: readonly string[], label = true): string {
  const known = list.filter((n) => elementLabel(n));
  const first = [...known, ...list.filter((n) => !elementLabel(n))].slice(0, 8);
  const shown = first.map((n) =>
    label ? `<${n}>${elementLabel(n) ? `(${elementLabel(n)})` : ''}` : n,
  );
  const rest = list.length - first.length;
  return shown.join(', ') + (rest > 0 ? ` 그 밖에 ${rest}가지` : '');
}
/** 빠진 것마다 하나씩: "head 또는 p" 꼴. */
const needs = (missing: readonly (readonly string[])[], label = true): string =>
  missing.map((one) => names(one, label).replaceAll(', ', ' 또는 ')).join(' / ');

function wording(
  p: Problem,
  parentName: string | undefined,
  korean: string,
): { what: string; expected: string } {
  switch (p.kind) {
    case 'misplaced': {
      const parent = p.parent || parentName || '';
      const what = parent
        ? `${say(p.name)}가 <${parent}>의 바로 아래에 놓여 있습니다. 이 자리에는 놓을 수 없는 요소입니다.`
        : `${say(p.name)}가 아직 올 수 없는 자리에 놓여 있습니다.`;
      if (DIVISION.has(parent)) {
        const block = ['p', 'head', 'div', 'sp'].includes(p.name);
        return {
          what,
          expected: block
            ? `<${parent}>의 이 자리에는 앞에 놓인 것과 이어질 수 있는 단위가 와야 합니다. 묶음 <div>가 나온 뒤에는 묶음 <div>만 이어질 수 있습니다.`
            : `<${parent}>의 바로 아래에는 문단 <p>나 묶음 <div> 같은 큰 단위가 옵니다. <${p.name}> 요소는 문단 <p>의 안쪽에 놓입니다.`,
        };
      }
      return {
        what,
        expected:
          p.name === 'p'
            ? '문단 <p>는 다른 문단이나 구간 안에 놓이지 않고 묶음 <div>나 <body> 바로 아래에 놓입니다.'
            : p.expected?.length
              ? `이 자리에는 다음 가운데 하나가 올 수 있습니다: ${names(p.expected)}`
              : '이 자리에는 다른 요소를 더 놓을 수 없습니다.',
      };
    }
    case 'stray-text':
      return {
        what: `<${p.parent}>의 바로 아래에 글자가 그대로 놓여 있습니다.`,
        expected: `<${p.parent}> 안의 글자는 문단 <p> 같은 단위로 감싸여 있어야 합니다.`,
      };
    case 'unknown-element':
      return {
        what: `<${p.name}>이라는 이름은 TEI의 약속에 없습니다.`,
        expected:
          'TEI가 정한 이름을 씁니다. 꼭 맞는 이름이 없으면 <seg>를 쓰고 type 값에 나의 이름을 적습니다.',
      };
    case 'incomplete':
      return {
        what: `${say(p.name)} 안에 꼭 있어야 할 것이 빠져 있습니다.`,
        expected:
          p.name === 'body' || p.name === 'div'
            ? `<${p.name}> 안에는 문단 <p>가 적어도 하나 있어야 합니다.`
            : p.missing.length > 0
              ? `<${p.name}> 안에 다음이 더 있어야 합니다: ${needs(p.missing)}`
              : `<${p.name}> 안의 내용이 아직 끝나지 않았습니다.`,
      };
    case 'attribute':
      return {
        what: `${say(p.name)}에 ${p.attribute} 속성이 적혀 있습니다. 이 요소에는 쓸 수 없는 속성입니다.`,
        expected:
          p.attribute === 'type' && p.expected.includes('ana')
            ? `type을 쓸 수 없는 요소에서는 범주를 ana 속성에 적습니다. type 속성을 빼거나, 스키마 표의 범주로 붙입니다.`
            : `${p.attribute} 속성을 빼거나, 이 속성을 쓸 수 있는 요소로 바꿉니다.`,
      };
    case 'value': {
      const what = `${say(p.name)}의 ${p.attribute} 속성에 적힌 값 “${p.value}”이 약속에 맞지 않습니다.`;
      if (p.allowed.length > 0) {
        const more = p.open ? ' (목록에 없어도 약속된 꼴이면 됩니다)' : '';
        return {
          what,
          expected: `이 속성에는 다음 가운데 하나를 적습니다: ${names(p.allowed, false)}${more}`,
        };
      }
      if (/\s/.test(p.value)) {
        return { what, expected: '값에는 빈칸을 쓸 수 없습니다. 붙여 적은 한 낱말이어야 합니다.' };
      }
      return {
        what,
        expected:
          p.attribute === 'xml:id'
            ? '번호표(xml:id)는 글자로 시작해야 하며 숫자로 시작할 수 없습니다. 예: p1'
            : '이 속성이 받는 꼴로 값을 고쳐 적습니다.',
      };
    }
    case 'missing-attribute': {
      const which = needs(p.missing, false);
      return {
        what: `${say(p.name)}에 꼭 있어야 할 속성(${which})이 없습니다.`,
        expected: `${which} 속성에 값을 적습니다.`,
      };
    }
    case 'duplicate-id':
      return {
        what: `번호표(xml:id) “${p.id}”가 두 곳에 붙어 있습니다.`,
        expected: '번호표는 문서 안에서 하나씩만 쓸 수 있습니다. 한쪽의 번호를 바꾸거나 뺍니다.',
      };
    case 'syntax':
      return {
        what: '태그의 짝이나 기호가 문법에 맞지 않아 이 뒤를 읽을 수 없습니다.',
        expected:
          '여는 태그마다 닫는 태그가 있고, 안에서 연 것을 먼저 닫아야 합니다. 본문의 & 기호는 &amp;로 적습니다.',
      };
    case 'other':
      return {
        what: korean || '원문 메시지가 가리키는 곳이 TEI의 약속과 맞지 않습니다.',
        expected: '원문 메시지를 복사해 인공지능에게 물어보면 자세한 풀이를 들을 수 있습니다.',
      };
  }
}

const excerpt = (el: XmlElement): string => {
  const value = fullText(el).replace(/\s+/g, ' ').trim();
  return value.length > 22 ? `${value.slice(0, 22)}…` : value;
};

/** 문단 번호를 앞세워 자리를 말한다. */
function place(path: readonly XmlElement[], line: number): string {
  const el = path.at(-1);
  if (!el) return `${line}째 줄`;
  const unit = [...path].reverse().find((e) => e.name === 'p' && getAttr(e, 'n'));
  const n = unit && unit !== el ? `${getAttr(unit, 'n')}번 문단의 ` : '';
  const quote = excerpt(el);
  return `${line}째 줄, ${n}<${el.name}>${quote ? ` “${quote}”` : ''}`;
}

export function explain(
  diagnostic: Finding,
  source: string,
  parsed?: { readonly doc: XmlDocument; readonly spans: Serialized['spans'] },
): Explained {
  const problem = classify(diagnostic);
  let path: XmlElement[] = [];
  // 문법 오류의 줄 번호는 메시지 안에만 있을 때가 있다("6:27: unexpected close tag.").
  const inMessage = problem.kind === 'syntax' ? /^(\d+):\d+: /.exec(diagnostic.message) : null;
  const line = inMessage ? Number(inMessage[1]) : diagnostic.line;
  if (parsed) {
    const key = nodeAt(parsed.spans, offsetOf(source, diagnostic.line, diagnostic.column));
    if (key !== undefined) path = pathTo(parsed.doc.root, key).filter((n) => isElement(n));
  }
  return {
    diagnostic,
    problem,
    nodeKey: path.at(-1)?.key,
    where: place(path, line),
    ...wording(problem, path.at(-2)?.name, diagnostic.korean),
  };
}

export const lineOfNode = (serialized: Serialized, key: number): number | undefined => {
  const span = serialized.spans.get(key);
  return span && lineOf(serialized.text, span.start);
};

/** 학교의 채팅 AI에 붙여 넣을 글: 원문 메시지, 앞뒤 몇 줄, 부탁의 말. */
export function questionForAi(e: Explained, source: string): string {
  const lines = source.split('\n');
  const line = Math.min(Math.max(Number(/^(\d+)째/.exec(e.where)?.[1] ?? 1), 1), lines.length);
  const from = Math.max(0, line - 4);
  const shown = lines.slice(from, line + 3).map((l, i) => {
    const number = from + i + 1;
    const cut = l.length > 300 ? `${l.slice(0, 300)}…` : l;
    return `${number === line ? '→' : ' '} ${String(number).padStart(4)} | ${cut}`;
  });
  return [
    'TEI XML 문서의 유효성 검사에서 오류가 나왔습니다.',
    '이 오류가 무슨 뜻인지, 어디를 어떻게 고쳐야 하는지 설명해 주세요. 저는 XML을 처음 배우는 학생입니다.',
    '',
    '[오류 메시지]',
    `Line ${line}: ${e.diagnostic.message}`,
    '',
    '[오류가 난 곳의 앞뒤]',
    ...shown,
  ].join('\n');
}
