/** 실습 밖의 약속: 폴더, 오프라인, 막다른 화면 없음, 작업 잃지 않기. */
import { changedLines, xmllintErrors } from '../tests/helpers/index.ts';
import {
  button,
  clickTag,
  drag,
  expect,
  file,
  isValid,
  path,
  save,
  slowView,
  test,
  withoutPickers,
} from './helpers.ts';

test('프로젝트 폴더를 열면 파일을 찾아 주고 03_인코딩에 저장하며, 있던 파일을 덮지 않는다', async ({
  page,
}) => {
  await page.addInitScript(
    ({ base, source, notes }) => {
      const put = async (dir: FileSystemDirectoryHandle, name: string, text: string) => {
        const w = await (await dir.getFileHandle(name, { create: true })).createWritable();
        await w.write(text);
        await w.close();
      };
      Object.assign(window, {
        showSaveFilePicker: undefined,
        showDirectoryPicker: async () => {
          const top = await navigator.storage.getDirectory();
          const project = await top.getDirectoryHandle('내프로젝트', { create: true });
          const a = await project.getDirectoryHandle('01_기준텍스트', { create: true });
          await put(a, '기준텍스트.txt', base);
          await put(a, '출처기록.md', source);
          await put(
            await project.getDirectoryHandle('02_주석', { create: true }),
            '주석.csv',
            notes,
          );
          return project;
        },
      });
    },
    {
      base: file('기준텍스트.txt'),
      source: file('출처기록.md'),
      notes: file('주석_기본.csv'),
    },
  );
  const stored = () =>
    page.evaluate(async () => {
      const top = await navigator.storage.getDirectory();
      const project = await top.getDirectoryHandle('내프로젝트');
      const dir = await project.getDirectoryHandle('03_인코딩');
      return (await (await dir.getFileHandle('기억과기록.xml')).getFile()).text();
    });

  await page.goto('./');
  await button(page, /^프로젝트 폴더 열기/).click();
  await button(page, '이 폴더의 파일로 새 문서 만들기').click();
  await expect(page.getByText('주석 10건을 읽었습니다.')).toBeVisible();
  await button(page, '대응표 채우기').click();
  await slowView(page, '주장', '대응표로 가기');
  await page.getByLabel('초록의 요소').selectOption('skip');
  await page.getByLabel('분홍의 요소').selectOption('term');
  await button(page, '태그로 바꾸기').click();
  await isValid(page);
  await button(page, '저장').click();
  await expect(page.locator('.toast')).toContainText('03_인코딩/기억과기록.xml에 저장했습니다');
  const first = await stored();

  // 같은 문서를 고쳐 저장하면 제자리에 저장된다.
  await clickTag(page, '적는다는 것은');
  await button(page, '태그 떼기').click();
  await button(page, '저장').click();
  // 앱이 쓰는 도중에는 읽히지 않으므로 그때는 다시 읽는다
  await expect
    .poll(async () => changedLines(first, await stored().catch(() => first)).added)
    .toBe(1);
  const second = await stored();
  expect(xmllintErrors([first, second])).toEqual([0, 0]);

  // 새 문서가 같은 이름이면 덮지 않고 다른 곳에 저장하게 한다.
  await button(page, '처음으로').click();
  await button(page, /^프로젝트 폴더 열기/).click();
  await expect(button(page, '기억과기록.xml')).toBeVisible();
  await button(page, '이 폴더의 파일로 새 문서 만들기').click();
  await button(page, '주석 없이 문서 만들기').click();
  await isValid(page);
  await save(page);
  expect(await stored()).toBe(second);
});

test('인터넷이 끊겨도 처음부터 저장까지 된다', async ({ page, context }) => {
  await withoutPickers(page);
  await page.goto('./');
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  // 같은 주소를 쓰는 다른 앱이 우리 파일을 지워도, 다시 열면 채워진다.
  await page.evaluate(async () => {
    for (const key of await caches.keys()) await caches.delete(key);
  });
  await page.reload();
  const count = () =>
    page.evaluate(async () => {
      const [key] = await caches.keys();
      return key ? (await (await caches.open(key)).keys()).length : 0;
    });
  await expect.poll(count).toBeGreaterThan(40);
  await context.setOffline(true);
  await page.reload();
  await button(page, '오류 한 건 고치기').click();
  await expect(page.locator('.status-line')).toContainText('고칠 곳 1개', { timeout: 15_000 });
  await button(page, '그 자리로 가기').click();
  await expect(page.frameLocator('iframe').locator('.cm-content')).toContainText('type="물음"', {
    timeout: 15_000,
  });
  await button(page, '고치기').click();
  await button(page, /^새 문단으로 감싸기/).click();
  await isValid(page);
  expect(xmllintErrors([(await save(page)).text])).toEqual([0]);
});

test('문법이 어긋난 파일도 고쳐서 열 수 있다', async ({ page }) => {
  await withoutPickers(page);
  await page.goto('./');
  const broken = file('연습_오류한건.xml').replace('</term>', '');
  await page
    .getByLabel('TEI 파일 열기')
    .setInputFiles({ name: '깨진.xml', mimeType: 'text/xml', buffer: Buffer.from(broken) });
  await expect(page.getByRole('heading', { name: /깨진.xml/ })).toBeVisible();
  await expect(page.getByRole('article', { name: '고칠 곳' })).toBeVisible({ timeout: 15_000 });
  const code = page.frameLocator('iframe').locator('.cm-content');
  await expect(code).toContainText('<TEI', { timeout: 15_000 });
  // 글이 먼저 보이고 잠시 뒤에 고칠 수 있게 된다
  await expect(code).not.toHaveAttribute('aria-readonly', 'true', { timeout: 15_000 });
  const whole = file('연습_오류한건.xml');
  await code.click();
  await page.keyboard.press('ControlOrMeta+a');
  // 고치다 만 글은 넣지 못하지만 사라지지 않는다
  await page.keyboard.insertText('<TEI>');
  await button(page, '고친 코드를 문서에 넣기').click();
  await expect(
    page.getByText('아직 문법이 맞지 않아 넣지 못했습니다', { exact: false }),
  ).toBeVisible();
  await expect(code).toContainText('<TEI>');
  await code.click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.insertText(whole);
  await button(page, '고친 코드를 문서에 넣기').click();
  await expect(page.locator('.status-line')).toContainText('고칠 곳 1개', { timeout: 15_000 });
});

test('저장하지 않은 작업은 창을 닫았다 열어도 이어서 하고, 다른 문서를 열어도 남는다', async ({
  page,
}) => {
  await withoutPickers(page);
  page.on('dialog', (d) => void d.accept());
  await page.goto('./');
  await page.getByLabel('TEI 파일 열기').setInputFiles(path('연습_오류한건.xml'));
  await drag(page, '하루 동안');
  const menu = page.getByRole('dialog', { name: '태그 붙이기' });
  await menu.getByRole('radio', { name: /term/ }).check();
  await menu.getByRole('button', { name: '태그 붙이기' }).click();
  await expect(page.locator('.doc-name')).toContainText('저장하지 않은 변경 있음');
  await page.waitForFunction(() =>
    localStorage.getItem('oxide-for-students:drafts')?.includes('하루 동안</term>'),
  );
  await page.reload();
  await button(page, '견본 주석 옮기기').click();
  await button(page, '주석 없이 문서 만들기').click();
  await isValid(page);
  await button(page, '처음으로').click();
  await page.getByRole('dialog').getByRole('button', { name: '처음으로 가기' }).click();
  await expect(button(page, '이어서 하기')).toHaveCount(2);
  await button(page, '이어서 하기').last().click();
  await expect(page.locator('.reader .tag', { hasText: '하루 동안' })).toBeVisible();
  // 저장하면 남겨 둔 것은 치워진다
  await save(page);
  await button(page, '처음으로').click();
  await expect(button(page, '이어서 하기')).toHaveCount(1);
});

test('엇갈리게 고르거나 문단을 넘겨 골라도 막히지 않는다', async ({ page }) => {
  await withoutPickers(page);
  await page.goto('./');
  await page.getByLabel('TEI 파일 열기').setInputFiles(path('연습_오류한건.xml'));
  await expect(page.locator('.status-line')).toContainText('고칠 곳 1개', { timeout: 15_000 });
  await button(page, '접기').click();
  const menu = page.getByRole('dialog', { name: '태그 붙이기' });

  await drag(page, '그러나', '고르는');
  await menu.getByRole('radio', { name: /term/ }).check();
  await menu.getByRole('button', { name: '태그 붙이기' }).click();
  await expect(menu).toContainText('일부만 겹칩니다');
  await menu.getByRole('button', { name: /^넓혀서 모두 품기/ }).click();
  await menu.getByRole('button', { name: '태그 붙이기' }).click();
  await expect(page.locator('.reader .tag .tag', { hasText: '적는다는 것은' })).toBeVisible();

  await drag(page, '뿐이라는', '물론 기록이');
  await expect(menu).toContainText('문단 2개에 걸쳐 있습니다');
  await menu.getByRole('radio', { name: /quote/ }).check();
  await menu.getByRole('button', { name: '태그 붙이기' }).click();
  await expect(page.locator('.reader [data-element="quote"]')).toHaveCount(2);

  await button(page, '펼치기').click();
  await button(page, '고치기').click();
  await button(page, /^뒤의 2번 문단 안으로 옮기기/).click();
  await isValid(page);
  expect(xmllintErrors([(await save(page)).text])).toEqual([0]);
});

test('원리 카드 여섯 장을 넘겨 보고, 문서에 주석을 더 가져온다', async ({ page }) => {
  await withoutPickers(page);
  await page.goto('./');
  await button(page, '견본 주석 옮기기').click();
  await button(page, '원리 카드 3').click();
  const card = page.getByRole('dialog', { name: /원리 카드/ });
  for (const n of [1, 2, 3, 4, 5, 6]) {
    await card.getByRole('button', { name: String(n), exact: true }).click();
    await expect(card).toHaveAttribute('aria-label', `원리 카드 ${n}`);
    await expect(card.locator('.card-question')).toBeVisible();
  }
  await card.getByRole('button', { name: '닫기' }).click();
  await button(page, '주석 없이 문서 만들기').click();
  await isValid(page);
  await button(page, '더 보기').click();
  await button(page, '주석 더 가져오기').click();
  await page.getByLabel('형광펜 주석 파일').setInputFiles(path('주석_기본.json'));
  await button(page, '대응표 채우기').click();
  await slowView(page, '주장', '대응표로 가기');
  await page.getByLabel('초록의 요소').selectOption('quote');
  await page.getByLabel('분홍의 요소').selectOption('term');
  await button(page, '태그로 바꾸기').click();
  await expect(page.locator('.toast')).toContainText('주석 10건을 옮겼습니다');
  await isValid(page);
  expect(xmllintErrors([(await save(page)).text])).toEqual([0]);
});
