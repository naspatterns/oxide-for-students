/** 같은 주소를 여러 앱이 나누어 쓴다. 남의 것은 읽지도, 고치지도, 지우지도 않는다. */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it, vi } from 'vitest';
import * as storage from '../src/platform/storage.ts';

const PREFIX = 'oxide-for-students:';
const others = { 'oxide:drafts': '["남의 것"]', settings: '{"a":1}', 'oxide-for-student': 'x' };

it('모든 보관 함수가 우리 이름으로만 읽고 쓰고, 남의 것은 그대로다', () => {
  for (const [k, v] of Object.entries(others)) localStorage.setItem(k, v);
  const touched: string[] = [];
  const proto = Object.getPrototypeOf(localStorage) as Storage;
  const spies = (['getItem', 'setItem', 'removeItem'] as const).map((name) => {
    const real = proto[name] as (...a: string[]) => unknown;
    return vi.spyOn(proto, name).mockImplementation(function (this: Storage, ...a: string[]) {
      touched.push(a[0] ?? '');
      return real.apply(this, a) as never;
    });
  });
  const never = [vi.spyOn(proto, 'clear'), vi.spyOn(proto, 'key')];

  // 이름이 save, add, load, remove로 시작하는 것을 빠짐없이 부른다. 새 함수도 저절로 든다.
  const round = { id: 'r', document: 'd', proposals: [] };
  const inputs: Record<string, readonly unknown[]> = {
    saveDraft: [{ id: 'a', name: 'a.xml', xml: '<a/>', time: '' }],
    removeDraft: ['a'],
    addSent: [{ id: 'a', request: '', mine: [] }],
    saveAnswers: ['a', { vague: '', added: '' }],
    saveNickname: ['가람'],
    saveRounds: ['d', [round]],
    loadRounds: ['d'],
    loadAnswers: ['a'],
  };
  const called = Object.entries(storage).filter(
    ([name, f]) => typeof f === 'function' && /^(save|add|load|remove)/.test(name),
  );
  expect(called.length).toBeGreaterThanOrEqual(17);
  for (const [name, f] of called) (f as (...a: unknown[]) => unknown)(...(inputs[name] ?? [{}]));

  expect(touched.length).toBeGreaterThan(17);
  expect(touched.filter((k) => !k.startsWith(PREFIX))).toEqual([]);
  for (const spy of never) expect(spy).not.toHaveBeenCalled();
  for (const spy of [...spies, ...never]) spy.mockRestore();
  for (const [k, v] of Object.entries(others)) expect(localStorage.getItem(k)).toBe(v);
});

it('브라우저의 보관함은 storage.ts에서만 만진다', () => {
  const files = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((f) =>
    /\.tsx?$/.test(f),
  );
  const users = files.filter((f) =>
    /localStorage|sessionStorage|indexedDB|\bcaches\b|document\.cookie/.test(
      readFileSync(join('src', f), 'utf8'),
    ),
  );
  expect(users).toEqual([join('platform', 'storage.ts')]);
  expect(readFileSync('src/platform/storage.ts', 'utf8')).not.toMatch(/\.clear\(|\.key\(/);
});
