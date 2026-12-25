import { describe, expect, it } from 'vitest';
import { parseBaseText } from '../src/core/base/baseText.ts';
import { decodeText } from '../src/core/base/decode.ts';
import { parseSourceRecord } from '../src/core/base/sourceRecord.ts';
import { sample } from './helpers/index.ts';

const bytes = (...n: number[]) => new Uint8Array(n);

describe('기준 텍스트', () => {
  it('번호가 없는 글: 줄마다 1부터 번호를 붙인다', () => {
    const base = parseBaseText(sample('기준텍스트.txt'));
    expect(base.numbered).toBe(false);
    expect(base.units.map((u) => u.n)).toEqual(['1', '2', '3', '4']);
    expect(base.points.slice(base.units[1]!.start, base.units[1]!.end).join('')).toBe(
      base.units[1]!.text,
    );
  });

  it('제목 줄과 번호가 있는 글(CRLF): 번호는 n이 되고 본문에서 빠진다', () => {
    const base = parseBaseText(sample('기준텍스트_번호있음.txt'));
    expect(base.units.map((u) => [u.role, u.n])).toEqual([
      ['title', undefined],
      ['unit', '1'],
      ['unit', '2'],
      ['unit', '3'],
      ['unit', '4'],
    ]);
    expect(base.units[1]!.text.startsWith('사람은')).toBe(true);
    expect(base.points.slice(base.units[2]!.start, base.units[2]!.start + 2).join('')).toBe('고대');
  });

  it('번호의 여러 꼴과 번호 없는 줄', () => {
    const base = parseBaseText('[1] 가\n(2) 나\n이어지는 줄\n3) 다\n10. 라\n');
    expect(base.units.map((u) => u.n)).toEqual(['1', '2', '2-1', '3', '10']);
    expect(base.units.map((u) => u.text)).toEqual(['가', '나', '이어지는 줄', '다', '라']);
  });

  it('연도로 시작하는 줄 하나 때문에 번호로 오해하지 않고, 학생이 바꿀 수 있다', () => {
    const value = '가나다\n1987. 봄이었다\n라마바';
    expect(parseBaseText(value).numbered).toBe(false);
    expect(parseBaseText('1. 가\n2. 나', { numbered: false }).units[0]!.text).toBe('1. 가');
  });

  it('첫 줄이 출처 기록의 제목과 같으면 제목으로 본다', () => {
    const base = parseBaseText('메논\n가\n나', { knownTitle: '메논' });
    expect(base.units[0]!.role).toBe('title');
    expect(base.units[1]!.n).toBe('1');
  });

  it('UTF-8, UTF-16, CP949, BOM, CRLF를 같은 글로 읽는다', () => {
    const utf8 = new TextEncoder().encode('\uFEFF가\r\n나\r다');
    expect(decodeText(utf8)).toEqual({ text: '가\n나\n다', encoding: 'utf-8' });
    expect(decodeText(bytes(0xb0, 0xa1))).toEqual({ text: '가', encoding: 'euc-kr' });
    expect(decodeText(bytes(0xff, 0xfe, 0x00, 0xac))).toEqual({ text: '가', encoding: 'utf-16' });
  });
});

describe('출처 기록', () => {
  it('제목과 목록으로 적은 견본', () => {
    const { fields, unread } = parseSourceRecord(sample('출처기록.md'));
    expect(fields).toMatchObject({
      author: '수업 개발진',
      title: '기억과 기록',
      date: '2026',
      edition: '1판',
      method: '수업 자료에서 복사',
      unit: '문단',
      later: '없음',
    });
    expect(fields.translator).toBeUndefined();
    expect(unread).toEqual([]);
  });

  it('표로 적은 것과 한 줄 서지', () => {
    const md = `| 항목 | 적을 내용 |\n|---|---|\n| 서지 사항 | 플라톤, 『메논』, 홍길동 옮김, 가나출판사, 2009, 1판 |\n| 대상 범위 | 70a–80e |\n| 메모 | 딴말 |`;
    const { fields, unread } = parseSourceRecord(md);
    expect(fields).toEqual({
      author: '플라톤',
      title: '메논',
      translator: '홍길동',
      publisher: '가나출판사',
      date: '2009',
      edition: '1판',
      scope: '70a–80e',
    });
    expect(unread).toEqual(['| 메모 | 딴말 |']);
  });

  it('"항목: 내용"만 적은 것', () => {
    const { fields } = parseSourceRecord('**저자**: 니체\n옮긴이: 김○○\n출판 연도：2015');
    expect(fields).toEqual({ author: '니체', translator: '김○○', date: '2015' });
  });
});
