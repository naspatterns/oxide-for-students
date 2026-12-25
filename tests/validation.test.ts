import { describe, expect, it } from 'vitest';
import { explain, questionForAi } from '../src/core/validation/explain.ts';
import { fixesFor } from '../src/core/validation/fixes.ts';
import { validateTei } from '../src/core/validation/validate.ts';
import { serialize } from '../src/core/xml/serialize.ts';
import { withRoot, type XmlDocument } from '../src/core/xml/tree.ts';
import { parse, sample, XmllintQueue } from './helpers/index.ts';

const lint = new XmllintQueue();
const HEADER = `<teiHeader><fileDesc><titleStmt><title>가</title></titleStmt><publicationStmt><p>나</p></publicationStmt><sourceDesc><p>다</p></sourceDesc></fileDesc></teiHeader>`;
const tei = (body: string) =>
  parse(
    `<TEI xmlns="http://www.tei-c.org/ns/1.0">${HEADER}<text><body>${body}</body></text></TEI>`,
  );

async function check(doc: XmlDocument) {
  const serialized = serialize(doc);
  const verdict = await validateTei(serialized.text);
  const errors = verdict.errors.map((d) =>
    explain(d, serialized.text, { doc, spans: serialized.spans }),
  );
  return { text: serialized.text, verdict, errors };
}

describe('오류 한 건이 있는 연습 파일', () => {
  const practice = parse(sample('연습_오류한건.xml'));

  it('xmllint에서도 앱에서도 오류가 꼭 한 건이다', async () => {
    const { text, errors } = await check(practice);
    lint.add('연습 파일', [text], 1);
    expect(errors).toHaveLength(1);
    expect(errors[0]!.diagnostic.message).toMatch(/^<seg> is not allowed here in <body>/);
  });

  it('세 줄 풀이: 어디에서, 무엇이, 무엇을 기대하는가', async () => {
    const e = (await check(practice)).errors[0]!;
    expect(e.where).toBe('25째 줄, <seg> “그렇다면 기록은 기억을 지키는 것인가, …”');
    expect(e.what).toContain('<body>의 바로 아래');
    expect(e.expected).toContain('문단 <p>');
  });

  it('고치는 길은 어느 것을 골라도 유효한 문서가 되고 본문을 잃지 않는다', async () => {
    const e = (await check(practice)).errors[0]!;
    const fixes = fixesFor(practice, e);
    expect(fixes.map((f) => f.id)).toEqual(['into-previous', 'into-next', 'own-paragraph']);
    const fixed = fixes.map((f) => serialize(f.apply(practice)).text);
    lint.add('고친 연습 파일', fixed);
    expect(fixed[0]).toContain('남는다. <seg type="물음">그렇다면');
    for (const f of fixed) expect(f).toContain('아니면 기억을 바꾸는 것인가.</seg>');
  });

  it('AI에게 물을 글에는 원문 메시지와 앞뒤 줄이 들어간다', async () => {
    const { text, errors } = await check(practice);
    const question = questionForAi(errors[0]!, text);
    expect(question).toContain('Line 25: <seg> is not allowed here in <body>');
    expect(question).toMatch(/→ +25 \| +<seg type="물음">/);
    expect(question).toContain('설명해 주세요');
  });
});

describe('다른 오류들', () => {
  const cases: [string, string, string, string[]][] = [
    ['문단이 묶음 뒤에', '<div><p>가</p></div><p>나</p>', 'misplaced', ['into-div', 'own-div']],
    [
      '묶음 뒤의 구간',
      '<div><p>가</p></div><seg>나</seg>',
      'misplaced',
      ['into-previous', 'own-paragraph'],
    ],
    [
      '빈칸이 든 값',
      '<div><p><seg type="핵심 주장">가</seg></p></div>',
      'value',
      ['join-value', 'drop-attribute'],
    ],
    [
      '한국어 cert',
      '<div><p><seg cert="높음">가</seg></p></div>',
      'value',
      ['value-high', 'value-medium', 'value-low', 'value-unknown', 'drop-attribute'],
    ],
    ['sp의 type', '<div><sp type="질문"><p>가</p></sp></div>', 'attribute', ['drop-attribute']],
    ['지어낸 이름', '<div><p><주장>가</주장></p></div>', 'unknown-element', ['to-seg', 'unwrap']],
    ['문단 밖의 글자', '<div>가<p>나</p></div>', 'stray-text', ['wrap-text']],
    [
      '같은 번호표',
      '<div><p xml:id="a">가</p><p xml:id="a">나</p></div>',
      'duplicate-id',
      ['drop-id'],
    ],
  ];
  it.each(cases)('%s: 풀이와 고치는 길', async (name, body, kind, ids) => {
    const doc = tei(body);
    const { errors } = await check(doc);
    expect(errors).toHaveLength(1);
    expect(errors[0]!.problem.kind).toBe(kind);
    const fixes = fixesFor(doc, errors[0]!);
    expect(fixes.map((f) => f.id)).toEqual(ids);
    const fixed = fixes.map((f) => serialize(f.apply(doc)).text);
    lint.add(name, fixed);
    for (const f of fixed) expect((await validateTei(f)).errors).toEqual([]);
  });

  it('기대하는 것은 진단의 온전한 목록에서 적는다', async () => {
    const [wrong] = (await check(tei('<div><p><seg cert="높음">가</seg></p></div>'))).errors;
    expect(wrong!.expected).toContain('high, medium, low, unknown');
    // 원문에서는 줄여 적은 목록도 자료에는 모두 있다
    const [nested] = (await check(tei('<div><p>가<div><p>나</p></div></p></div>'))).errors;
    expect(nested!.diagnostic.message).toMatch(/more\)/);
    expect(nested!.expected).toMatch(/<title>\(저작의 제목\).*그 밖에 \d+가지$/);
    const [empty] = (await check(tei('<div><table><head>가</head></table></div>'))).errors;
    expect(empty!.expected).toMatch(/안에 다음이 더 있어야 합니다: <row>/);
    const [sp] = (await check(tei('<div><sp type="질문"><p>가</p></sp></div>'))).errors;
    expect(sp!.expected).toContain('ana');
  });

  it('메시지의 말이 달라져도 풀이는 자료를 따른다', async () => {
    const xml = serialize(tei('<div>가<p>나</p></div>')).text;
    const [d] = (await validateTei(xml)).errors;
    expect(explain({ ...d!, message: 'Reworded' }, xml).problem.kind).toBe('stray-text');
  });

  it('모르는 종류는 지어내지 않고 oXide의 한국어 문장을 보인다', () => {
    const e = explain(
      {
        severity: 'error',
        source: 'relaxng',
        message: 'Something new',
        korean: '새로운 것',
        line: 3,
        column: 1,
      },
      'a\nb\nc',
    );
    expect(e.where).toBe('3째 줄');
    expect(e.what).toBe('새로운 것');
  });

  it('문법 오류는 메시지 안의 줄 번호를 쓴다', () => {
    const e = explain(
      {
        severity: 'error',
        source: 'well-formedness',
        code: 'xml-syntax',
        message: '6:27: unexpected close tag.',
        korean: '',
        line: 1,
        column: 1,
      },
      '',
    );
    expect(e.where).toBe('6째 줄');
  });

  it('유효한 문서에는 오류가 없다', async () => {
    const doc = tei('<div><p>가</p></div>');
    expect((await check(withRoot(doc, doc.root))).verdict).toMatchObject({
      valid: true,
      errors: [],
    });
  });
});

describe('xmllint와 공식 tei_all.rng', () => {
  it('위의 테스트가 만든 모든 문서가 기대한 대로다', () => {
    expect(lint.size).toBeGreaterThanOrEqual(20);
    expect(lint.run()).toEqual([]);
  });
});
