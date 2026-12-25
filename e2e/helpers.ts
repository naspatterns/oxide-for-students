import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test as base, type Locator, type Page } from '@playwright/test';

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
export async function clickTag(page: Page, words: string | RegExp): Promise<void> {
  const tag = page.locator('.reader .tag', { hasText: words }).first();
  await tag.scrollIntoViewIfNeeded();
  const at = await tag.evaluate((el) => {
    const r = el.getClientRects()[0];
    return { x: (r?.left ?? 0) + 6, y: (r?.top ?? 0) + (r?.height ?? 0) / 2 };
  });
  await page.mouse.click(at.x, at.y);
}

/** 단추를 눌러 내려받은 파일. */
export async function downloaded(
  page: Page,
  by: Locator,
): Promise<{ name: string; bytes: Buffer }> {
  const [d] = await Promise.all([page.waitForEvent('download'), by.click()]);
  return { name: d.suggestedFilename(), bytes: readFileSync(await d.path()) };
}
export const upload = (f: { name: string; bytes: Buffer }) => ({
  name: f.name,
  mimeType: 'application/octet-stream',
  buffer: f.bytes,
});
/** 메뉴에서 범주를 골라 붙인다. */
export async function mark(page: Page, words: string, category: string, cert?: string) {
  await drag(page, words);
  const menu = page.getByRole('dialog', { name: '태그 붙이기' });
  await menu.getByRole('radio', { name: category, exact: true }).check();
  if (cert) await menu.getByRole('radio', { name: cert, exact: true }).check();
  await menu.getByRole('button', { name: /붙이기$/ }).click();
  await expect(menu).toBeHidden();
}
/** 시스템의 클립보드 대신 이 창에 남긴 것을 읽는다. 함께 도는 다른 테스트와 섞이지 않는다. */
export const watchClipboard = (page: Page) =>
  page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: (value: string) => {
          (window as unknown as { copied: string }).copied = value;
          return Promise.resolve();
        },
      },
    });
  });
export const copied = (page: Page) =>
  page.evaluate(() => (window as unknown as { copied: string }).copied);
/** 맹자와 순자 견본을 연다. */
export async function openPractice(page: Page): Promise<void> {
  await button(page, '맹자와 순자 견본').click();
  await isValid(page);
}
export const tab = (page: Page, name: string | RegExp) =>
  page.getByRole('tab', { name, exact: typeof name === 'string' });

/** 폴더 열기를 지원하는 브라우저인 듯이, 브라우저 안의 폴더를 "내프로젝트"로 연다. */
export async function withFolder(
  page: Page,
  files: readonly (readonly [folder: string, name: string, body: string])[],
): Promise<(folder: string) => Promise<Record<string, string>>> {
  await page.addInitScript((files) => {
    Object.assign(window, {
      showDirectoryPicker: async () => {
        const top = await navigator.storage.getDirectory();
        const project = await top.getDirectoryHandle('내프로젝트', { create: true });
        for (const [folder, name, body] of files) {
          const dir = await project.getDirectoryHandle(folder, { create: true });
          const w = await (await dir.getFileHandle(name, { create: true })).createWritable();
          await w.write(body);
          await w.close();
        }
        return project;
      },
    });
  }, files);
  /** 폴더에 든 파일의 이름과 글. */
  return (folder) =>
    page.evaluate(async (folder) => {
      const top = await navigator.storage.getDirectory();
      const project = await top.getDirectoryHandle('내프로젝트');
      const dir = await project.getDirectoryHandle(folder, { create: true });
      const out: Record<string, string> = {};
      for await (const file of (
        dir as unknown as { values(): AsyncIterable<FileSystemFileHandle> }
      ).values())
        out[file.name.normalize('NFC')] = await (await file.getFile()).text();
      return out;
    }, folder);
}
