import { describe, expect, it } from 'vitest';
import { lineOf, nodeAt, offsetOf, serialize } from '../src/core/xml/serialize.ts';
import { parseXml } from '../src/core/xml/parse.ts';
import { parse, sample } from './helpers/index.ts';

const again = (xml: string) => serialize(parse(xml)).text;

describe('저장 모양', () => {
  it('연습 파일은 이미 저장 모양이다(열었다 저장해도 한 글자도 바뀌지 않는다)', () => {
    const xml = sample('연습_오류한건.xml');
    expect(again(xml)).toBe(xml);
  });

  it('들여쓰기와 속성의 차례가 달라도 한 모양이 되고, 두 번째부터는 바뀌지 않는다', () => {
    const a = `<TEI xmlns="http://www.tei-c.org/ns/1.0"><text><body><div type="조목" n="1"><p n="1" xml:id="p1">가 <seg type='물음'>나</seg></p></div></body></text></TEI>`;
    const b = `<?xml version="1.0"?>\r\n<TEI xmlns="http://www.tei-c.org/ns/1.0">\r\n\t<text><body>\r\n<div n="1" type="조목">\r\n\r\n<p xml:id="p1" n="1">가 <seg type="물음">나</seg></p></div>\r\n</body></text></TEI>`;
    expect(again(a)).toBe(again(b));
    expect(again(again(a))).toBe(again(a));
  });

  it('문단 안의 빈칸·줄바꿈·목록·서지는 한 글자도 바꾸지 않는다', () => {
    const p = `<p>가\n   나 <list><item>다</item> <item>라</item></list> <bibl><title>마</title></bibl> 바</p>`;
    const xml = `<TEI xmlns="http://www.tei-c.org/ns/1.0"><text><body><div>${p}</div></body></text></TEI>`;
    expect(again(xml)).toContain(p);
  });

  it('특수 문자, 주석, 처리 명령, 접두어를 지킨다', () => {
    const xml = `<?xml-model href="a"?><!--앞--><TEI xmlns="http://www.tei-c.org/ns/1.0" xmlns:x="urn:x"><text><body><p x:a="&lt;&quot;&#10;">&amp;&lt;&gt;<!--안--><![CDATA[<]]></p></body></text></TEI><!--뒤-->`;
    const out = again(xml);
    expect(out).toContain('<?xml-model href="a"?>\n<!--앞-->\n<TEI');
    expect(out).toContain('<p x:a="&lt;&quot;&#10;">&amp;&lt;&gt;<!--안-->&lt;</p>');
    expect(out.endsWith('</TEI>\n<!--뒤-->\n')).toBe(true);
    expect(again(out)).toBe(out);
  });

  it('줄·칸에서 마디를 찾는다', () => {
    const doc = parse(sample('연습_오류한건.xml'));
    const { text, spans } = serialize(doc);
    const at = text.indexOf('<seg type="물음">');
    const line = lineOf(text, at);
    expect(line).toBe(25);
    expect(offsetOf(text, line, 7)).toBe(at);
    const span = spans.get(nodeAt(spans, at + 1) ?? -1);
    expect(span?.start).toBe(at);
  });

  it('문법에 맞지 않으면 null', () => {
    expect(parseXml('<a><b></a>')).toBeNull();
    expect(parseXml('')).toBeNull();
  });
});
