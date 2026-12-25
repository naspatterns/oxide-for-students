import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test as base, type Page } from '@playwright/test';

/** 어느 화면에서도 스크립트 오류와 바깥으로 나가는 요청이 없어야 한다. */
export const test = base.extend<{ watch: undefined }>({
  watch: [
    async ({ page, baseURL }, use) => {
      const problems: string[] = [];
      const home = new URL(baseURL ?? '').origin;
      page.on('pageerror', (e) => problems.push(`오류: ${e.message}`));
      page.on('console', (m) => {
        if (m.type() === 'error') problems.push(`콘솔: ${m.text()}`);
      });
      page.on('request', (r) => {
        const { protocol, origin } = new URL(r.url());
        if (protocol.startsWith('http') && origin !== home) problems.push(`바깥 요청: ${r.url()}`);
      });
      await use(undefined);
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };

export const path = (name: string) => join('samples', name);
export const file = (name: string) => readFileSync(path(name), 'utf8');
export const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: typeof name === 'string' });

/** 저장 창이 없는 브라우저(사파리, 파이어폭스)처럼 내려받기로 저장하게 한다. */
export const withoutPickers = (page: Page) =>
  page.addInitScript(() => {
    for (const name of ['showSaveFilePicker', 'showDirectoryPicker'])
      Object.defineProperty(window, name, { value: undefined, configurable: true });
  });

export async function save(page: Page): Promise<{ name: string; text: string }> {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    button(page, '저장').click(),
  ]);
  return { name: download.suggestedFilename(), text: readFileSync(await download.path(), 'utf8') };
}

export const isValid = (page: Page) =>
  expect(page.locator('.status-line')).toContainText('유효함(Valid)', { timeout: 15_000 });

/** 갈무리. height를 주면 창을 그만큼 늘려 맨 위부터 담는다. */
export async function screenshot(page: Page, name: string, height?: number): Promise<void> {
  if (!process.env.SCREENS) return;
  const size = page.viewportSize();
  if (height && size) {
    await page.setViewportSize({ ...size, height });
    await page.evaluate(() => window.scrollTo(0, 0));
  }
  await page.screenshot({ path: `docs/screens/${name}.png` });
  if (height && size) await page.setViewportSize(size);
}

/** 본문에서 글을 마우스로 끌어 고른다. */
export async function drag(page: Page, from: string, to = from): Promise<void> {
  const find = (words: string, end: boolean, scroll = false) =>
    page.evaluate(
      ({ words, end, scroll }) => {
        for (const unit of document.querySelectorAll('[data-unit]')) {
          const walker = document.createTreeWalker(unit, NodeFilter.SHOW_TEXT);
          for (let n = walker.nextNode(); n; n = walker.nextNode()) {
            const at = n.textContent?.indexOf(words) ?? -1;
            if (at < 0) continue;
            const range = document.createRange();
            const i = end ? at + words.length - 1 : at;
            range.setStart(n, i);
            range.setEnd(n, i + 1);
            if (scroll) {
              const page = unit.closest('.page');
              page?.scrollBy(
                0,
                range.getBoundingClientRect().top - page.getBoundingClientRect().top - 60,
              );
            }
            const r = range.getBoundingClientRect();
            return { x: end ? r.right - 1 : r.left + 1, y: r.top + r.height / 2 };
          }
        }
        throw new Error(`본문에서 찾지 못함: ${words}`);
      },
      { words, end, scroll },
    );
  const a = await find(from, false, true);
  const b = await find(to, true);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2);
  await page.mouse.move(b.x, b.y, { steps: 4 });
  await page.mouse.up();
}

/** 천천히 보기: 첫 주석을 골라 끝까지 넘긴다. */
export async function slowView(page: Page, type: string, done: string): Promise<void> {
  await page.locator('.pick-one button').first().click();
  for (let i = 0; i < 3; i++) await button(page, /^다음/).click();
  await page.getByRole('radio', { name: /seg/ }).check();
  await page.getByLabel(/type의 값/).fill(type);
  await button(page, /^다음/).click();
  await button(page, done).click();
}

/** 태그의 첫 글자를 누른다(여러 줄에 걸친 태그의 한가운데는 태그 밖일 수 있다). */
export async function clickTag(page: Page, words: string): Promise<void> {
  const tag = page.locator('.reader .tag', { hasText: words }).first();
  await tag.scrollIntoViewIfNeeded();
  const at = await tag.evaluate((el) => {
    const r = el.getClientRects()[0];
    return { x: (r?.left ?? 0) + 6, y: (r?.top ?? 0) + (r?.height ?? 0) / 2 };
  });
  await page.mouse.click(at.x, at.y);
}
