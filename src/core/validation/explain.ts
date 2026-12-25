/**
 * 오류 한 건을 한국어 세 줄로: 어디에서 / 무엇이 / 무엇을 기대하는가.
 * oXide 검증기의 영어 메시지 꼴을 알아보고 풀이한다. 모르는 꼴이면 지어내지 않고 원문을 가리킨다.
 */
import { elementLabel } from '../tei/elements.ts';
import { fullText } from '../tei/units.ts';
import { lineOf, nodeAt, offsetOf, type Serialized } from '../xml/serialize.ts';
import { getAttr, isElement, pathTo, type XmlDocument, type XmlElement } from '../xml/tree.ts';
import type { Diagnostic } from './validate.ts';

export type Problem =
  | { readonly kind: 'misplaced'; readonly name: string; readonly parent: string }
  | { readonly kind: 'stray-text'; readonly parent: string }
  | { readonly kind: 'unknown-element'; readonly name: string }
  | { readonly kind: 'incomplete'; readonly name: string }
  | { readonly kind: 'attribute'; readonly name: string; readonly attribute: string }
  | {
      readonly kind: 'value';
      readonly name: string;
      readonly attribute: string;
      readonly value: string;
      readonly allowed: string | undefined;
    }
  | { readonly kind: 'missing-attribute'; readonly name: string; readonly attribute: string }
  | { readonly kind: 'duplicate-id'; readonly id: string }
  | { readonly kind: 'syntax' }
  | { readonly kind: 'other' };

export interface Explained {
  readonly diagnostic: Diagnostic;
  readonly problem: Problem;
  /** 문제가 놓인 요소(문서를 읽을 수 있을 때). */
  readonly nodeKey: number | undefined;
  readonly where: string;
  readonly what: string;
  readonly expected: string;
}

export function classify(d: Pick<Diagnostic, 'message' | 'source'>): Problem {
  if (d.source === 'well-formedness') return { kind: 'syntax' };
  const m = (re: RegExp) => re.exec(d.message);
  let r = m(/^<([^<>]+)> is not allowed here in <([^<>]+)>/);
  if (r) return { kind: 'misplaced', name: r[1] ?? '', parent: r[2] ?? '' };
  r = m(/^<([^<>]+)> is not allowed here yet/);
  if (r) return { kind: 'misplaced', name: r[1] ?? '', parent: '' };
  r = m(/^Text is not allowed in <([^<>]+)>$/);
  if (r) return { kind: 'stray-text', parent: r[1] ?? '' };
  r = m(/^Unknown element <([^<>]+)>$/);
  if (r) return { kind: 'unknown-element', name: r[1] ?? '' };
  r = m(/^<([^<>]+)> is incomplete: /);
  if (r) return { kind: 'incomplete', name: r[1] ?? '' };
  r = m(/^Attribute "([^"]+)" is not allowed on <([^<>]+)>$/);
  if (r) return { kind: 'attribute', attribute: r[1] ?? '', name: r[2] ?? '' };
  r = m(/^Invalid value "(.*)" for attribute "([^"]+)" on <([^<>]+)>\.(?: Allowed: (.+))?$/s);
  if (r) {
    return {
      kind: 'value',
      value: r[1] ?? '',
      attribute: r[2] ?? '',
      name: r[3] ?? '',
      allowed: r[4],
    };
  }
  r = m(/^<([^<>]+)> is missing required attributes?: (.+)$/);
  if (r) return { kind: 'missing-attribute', name: r[1] ?? '', attribute: r[2] ?? '' };
  r = m(/^Duplicate (?:xml:id|ID) "(.*)" — /);
  if (r) return { kind: 'duplicate-id', id: r[1] ?? '' };
  return { kind: 'other' };
}

/** <seg> 요소(그 밖의 구간) */
const say = (name: string) => {
  const label = elementLabel(name);
  return `<${name}> 요소${label ? `(${label})` : ''}`;
};

const DIVISION = new Set(['body', 'div', 'front', 'back']);

function wording(p: Problem, parentName: string | undefined): { what: string; expected: string } {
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
            : '원문 메시지의 expected 뒤에 이 자리에 올 수 있는 요소의 이름이 적혀 있습니다.',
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
            : '원문 메시지의 missing 뒤에 빠진 요소의 이름이 적혀 있습니다.',
      };
    case 'attribute':
      return {
        what: `${say(p.name)}에 ${p.attribute} 속성이 적혀 있습니다. 이 요소에는 쓸 수 없는 속성입니다.`,
        expected: `${p.attribute} 속성을 빼거나, 이 속성을 쓸 수 있는 요소로 바꿉니다.`,
      };
    case 'value': {
      const what = `${say(p.name)}의 ${p.attribute} 속성에 적힌 값 “${p.value}”이 약속에 맞지 않습니다.`;
      if (p.allowed)
        return { what, expected: `이 속성에는 다음 가운데 하나를 적습니다: ${p.allowed}` };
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
    case 'missing-attribute':
      return {
        what: `${say(p.name)}에 꼭 있어야 할 속성(${p.attribute})이 없습니다.`,
        expected: `${p.attribute} 속성에 값을 적습니다.`,
      };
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
        what: '원문 메시지가 가리키는 곳이 TEI의 약속과 맞지 않습니다.',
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
  diagnostic: Diagnostic,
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
    ...wording(problem, path.at(-2)?.name),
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
