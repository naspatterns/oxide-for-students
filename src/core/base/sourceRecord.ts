/** 출처기록.md 읽기. 3주차의 양식을 따르되 표·목록·제목 어느 꼴로 적어도 받는다. */
import type { HeaderFields } from '../tei/header.ts';

export interface SourceRecord {
  readonly fields: Partial<HeaderFields>;
  /** 어느 칸에 넣을지 몰라 옮기지 않은 줄. */
  readonly unread: readonly string[];
}

const KEYS: readonly (readonly [keyof HeaderFields, RegExp])[] = [
  ['translator', /^(번역자|옮긴이|역자)$/],
  ['author', /^(저자|지은이|원저자|글쓴이)$/],
  ['title', /^(제목|책제목|저작|텍스트)$/],
  ['publisher', /^(출판사|펴낸곳|발행처)$/],
  ['date', /^(출판연도|출간연도|출판년도|연도|발행연도)$/],
  ['edition', /^(판|판본|판차)$/],
  ['scope', /^(대상범위|범위|대상으로삼은범위)$/],
  ['method', /^(확보방법|텍스트를확보한방법)$/],
  ['unit', /^(번호를부여한단위|단위)$/],
  ['footnotes', /^(각주의처리|각주의처리방식|각주)$/],
  ['checked', /^(원본과대조한위치|대조한위치|대조)$/],
  ['rights', /^(권리의상태|권리)$/],
  ['later', /^(확정이후에발견한사항|확정이후|발견한사항)$/],
];
const BIBLIOGRAPHY = /^(서지사항|서지)$/;
const EMPTY = /^(없음|없다|해당없음|미상|-|—)?$/;

const clean = (s: string) => s.replace(/[*_`]/g, '').trim();
const keyOf = (label: string) => {
  const bare = clean(label).replace(/\s+/g, '');
  return KEYS.find(([, re]) => re.test(bare))?.[0];
};

export function parseSourceRecord(markdown: string): SourceRecord {
  const fields: Partial<Record<keyof HeaderFields, string>> = {};
  const unread: string[] = [];
  let section: keyof HeaderFields | 'bibliography' | null = null;

  const put = (key: keyof HeaderFields, value: string) => {
    const v = clean(value);
    // 번역자 "없음"은 빈칸으로 둔다. 각주·확정 이후의 "없음"은 뜻이 있는 기록이다.
    if (v === '' || (EMPTY.test(v) && !['footnotes', 'later', 'checked'].includes(key))) return;
    fields[key] = fields[key] ? `${fields[key]} ${v}` : v;
  };
  const pair = (label: string, value: string): boolean => {
    if (BIBLIOGRAPHY.test(clean(label).replace(/\s+/g, ''))) {
      section = 'bibliography';
      readBibliography(value, put);
      return true;
    }
    const key = keyOf(label);
    if (key) put(key, value);
    return key !== undefined;
  };

  for (const raw of markdown.normalize('NFC').split('\n')) {
    const line = raw.trim();
    if (line === '' || /^[-|:\s=]+$/.test(line)) continue;
    const heading = /^#+\s*(.+?)\s*#*$/.exec(line);
    if (heading) {
      const label = heading[1] ?? '';
      const [name = '', ...rest] = label.split(/[:：]/);
      section = null;
      if (rest.length > 0 && pair(name, rest.join(':'))) continue;
      section = BIBLIOGRAPHY.test(label.replace(/\s+/g, ''))
        ? 'bibliography'
        : (keyOf(label) ?? null);
      continue;
    }
    if (line.startsWith('|')) {
      const [label = '', ...cells] = line.replace(/^\||\|$/g, '').split('|');
      if (!pair(label, cells.join(' ').trim()) && !/항목/.test(label)) unread.push(line);
      continue;
    }
    const item = line.replace(/^(?:[-*+]|\d+\.)\s+/, '');
    const colon = /^([^:：]{1,20})[:：]\s*(.*)$/.exec(item);
    if (colon && pair(colon[1] ?? '', colon[2] ?? '')) continue;
    if (section === 'bibliography') readBibliography(item, put);
    else if (section) put(section, item);
    else unread.push(line);
  }
  return { fields, unread };
}

/** "플라톤, 『메논』, 김○○ 옮김, ○○출판사, 2009, 1판"처럼 한 줄로 적은 서지. */
function readBibliography(line: string, put: (key: keyof HeaderFields, value: string) => void) {
  const rest: string[] = [];
  for (const part of clean(line).split(/[,，]/)) {
    const s = part.trim();
    const title = /[『《「〈](.+?)[』》」〉]/.exec(s);
    const translator = /^(.+?)\s*(?:옮김|역|번역)$/.exec(s);
    if (s === '') continue;
    if (title) put('title', title[1] ?? '');
    else if (translator) put('translator', translator[1] ?? '');
    else if (/^\d{4}(년)?$/.test(s)) put('date', s.replace('년', ''));
    else if (/판$/.test(s)) put('edition', s);
    else rest.push(s);
  }
  const [author, ...others] = rest;
  if (author) put('author', author);
  if (others.length > 0) put('publisher', others.join(', '));
}
