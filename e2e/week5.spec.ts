/** 5주차 실습 5-2부터 5-5까지를 학생이 하는 순서대로 밟는다. */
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
  screenshot,
  slowView,
  test,
  withoutPickers,
} from './helpers.ts';

test.beforeEach(async ({ page }) => {
  await withoutPickers(page);
  await page.goto('./');
});

test('실습 5-2: 천천히 보기의 다섯 칸', async ({ page }) => {
  await button(page, '천천히 보기').click();
  await button(page, /기록은 다른 사람의 손에 넘어가/).click();
  const stage = page.locator('.slow-stage');
  const next = button(page, /^다음/);

  // 1 칠한 부분
  await expect(stage.locator('mark')).toHaveText(
    '기록은 다른 사람의 손에 넘어가 그 사람의 물음에 답한다',
  );
  await screenshot(page, '화면_5-1_1칠한부분');
  await next.click();
  // 2 기록 한 건: 순번이 본문을 첫 글자부터 센 것과 같다
  const points = Array.from(file('기준텍스트.txt').replace(/\r\n/g, '\n'));
  const cells = await stage.locator('dd').allTextContents();
  const [first, last] = cells.slice(0, 2).map((c) => Number.parseInt(c, 10));
  expect(points.slice((first ?? 0) - 1, last).join('')).toBe(
    '기록은 다른 사람의 손에 넘어가 그 사람의 물음에 답한다',
  );
  await screenshot(page, '화면_5-1_2기록한건');
  await next.click();
  // 3 표의 한 행
  await expect(stage.locator('tr.current td').first()).toHaveText(String(first));
  await screenshot(page, '화면_5-1_3표의한행');
  await next.click();
  // 4 대응표: 직접 골라야 넘어간다
  await expect(next).toBeDisabled();
  await page.getByRole('radio', { name: /seg/ }).check();
  await expect(next).toBeDisabled();
  await page.getByLabel(/type의 값/).fill('주장');
  await screenshot(page, '화면_5-1_4대응표');
  await next.click();
  // 5 태그 한 쌍
  await expect(stage.locator('.slow-code')).toContainText(
    '<seg type="주장">기록은 다른 사람의 손에 넘어가 그 사람의 물음에 답한다</seg>',
  );
  await screenshot(page, '화면_5-1_5태그한쌍');
  await button(page, '마치기').click();
  await expect(page.getByRole('heading', { name: 'oXide for Students' })).toBeVisible();
});

test('실습 5-3: 내 파일 세 개로 유효한 TEI 만들기', async ({ page }) => {
  await button(page, '새 문서 만들기 기준 텍스트와 형광펜 주석을 불러옵니다').click();
  await page.getByLabel('기준 텍스트 파일').setInputFiles(path('기준텍스트.txt'));
  await page.getByLabel('출처 기록 파일').setInputFiles(path('출처기록.md'));
  await page.getByLabel('형광펜 주석 파일').setInputFiles(path('주석_기본.csv'));
  await expect(page.getByText('주석 10건을 읽었습니다.')).toBeVisible();
  await button(page, '대응표 채우기').click();

  // 처음에는 천천히 보기를 거치고, 거기서 고른 것이 대응표에 놓인다.
  await expect(page.getByRole('heading', { name: /천천히 보기/ })).toBeVisible();
  await expect(button(page, '그만 보기')).toHaveCount(0);
  await slowView(page, '주장', '대응표로 가기');
  await expect(page.getByLabel('노랑의 요소')).toHaveValue('seg');

  const convert = button(page, '태그로 바꾸기');
  await expect(convert).toBeDisabled();
  await page.getByLabel('초록의 요소').selectOption('seg');
  await page
    .getByRole('region', { name: '초록' })
    .getByLabel(/type의 값/)
    .fill('근거');
  await page.getByLabel('분홍의 요소').selectOption('term');
  // 주석 한 건만 다르게
  const pink = page.getByRole('region', { name: '분홍' }).getByRole('listitem').first();
  await pink.getByRole('button', { name: '이것만 다르게' }).click();
  await pink.getByLabel('“고대 그리스의 한 대화편”의 요소').selectOption('title');
  await page.evaluate(() => window.scrollTo(0, 0));
  await screenshot(page, '화면_5-2_대응표');
  await convert.click();

  await isValid(page);
  await expect(page.locator('.celebrate')).toContainText('주석 10건이 태그로 옮겨졌습니다');
  await page.locator('.celebrate').getByRole('button', { name: '코드 보기' }).click();
  await expect(page.frameLocator('iframe').locator('.cm-content')).toContainText('<TEI', {
    timeout: 15_000,
  });
  await clickTag(page, '적는다는 것은');
  await page.getByRole('tab', { name: '코드 보기' }).click();
  await expect(page.frameLocator('iframe').locator('.cm-content')).toContainText('type="주장"');
  await screenshot(page, '화면_5-3_변환결과');

  const one = await save(page);
  const two = await save(page);
  expect(one.name).toBe('기억과기록.xml');
  expect(two.text).toBe(one.text);
  expect(
    one.text.match(/<title>고대 그리스의 한 대화편|<title[^>]*>고대 그리스의 한 대화편/g),
  ).toHaveLength(1);
  expect(one.text.match(/<seg [^>]*type="주장"/g)).toHaveLength(4);
  expect(xmllintErrors([one.text])).toEqual([0]);
});

test('실습 5-3: 엇갈린 구간을 묻고 답한 대로 옮긴다', async ({ page }) => {
  await button(page, '겹친 주석 옮기기').click();
  await button(page, '대응표 채우기').click();
  await slowView(page, '주장', '대응표로 가기');
  const rows = page.locator('.mapping-row');
  for (let i = 0; i < (await rows.count()); i++) {
    const row = rows.nth(i);
    if ((await row.locator('.mapping-choice select').inputValue()) !== '') continue;
    await row.locator('.mapping-choice select').selectOption('seg');
    await row
      .locator('.mapping-choice')
      .getByLabel(/type의 값/)
      .fill(`범주${i}`);
  }
  await button(page, '태그로 바꾸기').click();
  const heading = page.getByRole('heading', { name: '한 번 더 생각해 볼 구간' });
  await expect(heading).toBeVisible();
  await screenshot(page, '엇갈린_구간');
  // 앞의 답을 고칠 수 있다
  await page.locator('.answers button').last().click();
  await button(page, '앞의 답 고치기').click();
  let asked = 0;
  while (await heading.isVisible()) {
    await page.locator('.answers button').first().click();
    expect(++asked).toBeLessThan(10);
  }
  expect(asked).toBeGreaterThanOrEqual(3);
  await isValid(page);
  expect(xmllintErrors([(await save(page)).text])).toEqual([0]);
});

test('실습 5-4: 저장한 파일을 열어 헤더를 채우고 태그 다섯 건을 더한다', async ({ page }) => {
  // 1일차에 저장한 파일
  await button(page, '견본 주석 옮기기').click();
  await button(page, '대응표 채우기').click();
  await slowView(page, '주장', '대응표로 가기');
  await page.getByLabel('초록의 요소').selectOption('quote');
  await page.getByLabel('분홍의 요소').selectOption('term');
  await button(page, '태그로 바꾸기').click();
  await isValid(page);
  const dayOne = await save(page);

  await page.goto('./');
  await page
    .getByLabel('TEI 파일 열기')
    .setInputFiles({ name: dayOne.name, mimeType: 'text/xml', buffer: Buffer.from(dayOne.text) });
  await isValid(page);

  await page.getByRole('tab', { name: '헤더 보기' }).click();
  await expect(page.getByLabel('제목', { exact: true })).toHaveValue('기억과 기록');
  await page.getByLabel('번역자').fill('김하늘');
  await page.getByLabel('번역자').press('Enter');
  await page.getByRole('tab', { name: '태그' }).click();

  const menu = page.getByRole('dialog', { name: '태그 붙이기' });
  const tag = async (words: string, element: string, type = '', memo = '') => {
    await drag(page, words);
    await expect(menu).toContainText(words.slice(0, 10));
    await menu.getByRole('radio', { name: new RegExp(element) }).check();
    if (type) await menu.getByLabel(/type의 값/).fill(type);
    if (memo) await menu.getByRole('textbox', { name: /메모/ }).fill(memo);
    if (words === '사관이 적지 않은 것') await screenshot(page, '화면_5-4_요소메뉴');
    await menu.getByRole('button', { name: '태그 붙이기' }).click();
    await expect(menu).toBeHidden();
  };
  const count = await page.locator('.reader .tag').count();
  await tag('문자를 발명한 신', 'persName');
  await tag('왕의 걱정', 'term');
  await tag('사관이 적지 않은 것', 'seg', '빠진 것', '누가 고르는가');
  await tag('그렇게 추려진 것', 'seg', '핵심');
  const before = (await save(page)).text;
  await tag('일기', 'title');
  expect(await page.locator('.reader .tag').count()).toBe(count + 5);
  await isValid(page);
  const after = await save(page);
  // 태그 하나를 더한 차이는 그 문단 한 줄뿐이다.
  expect(changedLines(before, after.text)).toEqual({ added: 1, removed: 1 });

  // 잘못 붙인 태그를 떼면 본문도 파일도 앞과 같아지고, 되돌리면 다시 붙는다.
  await button(page, '태그 떼기').click();
  expect((await save(page)).text).toBe(before);
  await button(page, '되돌리기').click();
  const final = await save(page);
  expect(final.text).toBe(after.text);
  expect(final.text).toContain('<editor role="번역자">김하늘</editor>');
  expect(final.text).toMatch(
    /<seg xml:id="m\d+" type="빠진것">사관이 적지 않은 것<\/seg><note type="메모" target="#m\d+">누가 고르는가<\/note>/,
  );
  expect(xmllintErrors([dayOne.text, before, final.text])).toEqual([0, 0, 0]);
});

test('실습 5-5: 연습용 파일의 오류 한 건을 읽고 고친다', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.getByLabel('TEI 파일 열기').setInputFiles(path('연습_오류한건.xml'));
  await expect(page.locator('.status-line')).toContainText('고칠 곳 1개', { timeout: 15_000 });
  const card = page.getByRole('article', { name: '고칠 곳' });
  await expect(card.locator('.original')).toContainText('<seg> is not allowed here in <body>');
  await expect(card.locator('dd')).toHaveCount(3);
  await expect(card.locator('dd').first()).toContainText('25째 줄');

  await button(page, 'AI에게 물을 글 복사').click();
  await expect(card.getByRole('status')).toContainText('복사했습니다');
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain('is not allowed here in <body>');

  await button(page, '그 자리로 가기').click();
  await expect(page.frameLocator('iframe').locator('.cm-content')).toContainText('type="물음"', {
    timeout: 15_000,
  });
  await button(page, '고치기').click();
  await screenshot(page, '오류_풀이');
  await button(page, /^앞의 1번 문단 안으로 옮기기/).click();
  await isValid(page);
  await expect(page.locator('.celebrate')).toContainText('내 손으로 고쳤습니다');
  const fixed = await save(page);
  expect(xmllintErrors([file('연습_오류한건.xml'), fixed.text])).toEqual([1, 0]);
});
