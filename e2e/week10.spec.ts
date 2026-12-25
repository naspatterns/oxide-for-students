/** 10주차 활동 10-1–10-5를 학생이 하는 순서대로 밟는다. 폴더 열기를 지원하지 않는 브라우저에서 돈다. */
import type { Page } from '@playwright/test';
import { decodeText } from '../src/core/base/decode.ts';
import { xmllintErrors } from '../tests/helpers/index.ts';
import {
  button,
  clickTag,
  copied,
  downloaded,
  drag,
  expect,
  isValid,
  mark,
  openPractice,
  save,
  screenshot,
  tab,
  test,
  upload,
  watchClipboard,
  withoutPickers,
} from './helpers.ts';

/** 끌고 나서 고른 구절이 옆 칸에 적히기를 기다린다(사람보다 빨리 다음 칸으로 가지 않게). */
async function pick(page: Page, from: string, to = from) {
  await drag(page, from, to);
  const words = from === to ? from : `${from}${to}`;
  await expect(page.locator('.chosen')).toContainText(`“${words}”`);
}

test.beforeEach(async ({ page }) => {
  await withoutPickers(page);
  await watchClipboard(page);
  await page.goto('./');
});

test('활동 10-1–10-3: 구획을 나누고, 표시하고, 집계와 찾기로 되짚는다', async ({ page }) => {
  await openPractice(page);
  const side = page.locator('.side');

  // 구획 나누기
  await tab(page, '구획').click();
  await expect(side.getByLabel('구획의 이름')).toHaveValue('1구획');
  await side.getByLabel('끝').selectOption({ index: 1 });
  await button(page, '구획으로 정하기').click();
  const first = side.getByRole('listitem', { name: '1구획' });
  await expect(first).toContainText('1–2');
  await expect(first).toContainText('표시 0건');
  // 다음 구획의 이름과 처음이 미리 채워져 있다
  await button(page, '구획으로 정하기').click();
  await expect(side.getByRole('listitem', { name: '2구획' })).toContainText('3');
  await isValid(page);

  // 표시하기
  await mark(page, '맹자', '인물');
  await tab(page, '구획').click();
  await mark(page, '아이', '인물', '낮음');
  await tab(page, '구획').click();
  await expect(first).toContainText('인물 2');
  await first.getByRole('button', { name: '진척표 한 줄 복사' }).click();
  expect(await copied(page)).toMatch(
    /^\| 1구획 \| 1–2 \| \d{4}-\d{2}-\d{2} \| {2}\| 인물 2 \| 아이\(확신 낮음\) \|$/,
  );

  // 집계
  await button(page, '집계').click();
  const table = page.getByRole('table', { name: '구획과 범주의 표' });
  await expect(table.getByRole('row', { name: /^1구획/ })).toContainText('2');
  await page.getByLabel(/cert 낮음 빼고 세기/).check();
  await expect(page.locator('.big-number')).toHaveText('1');
  await page.getByLabel(/cert 낮음 빼고 세기/).uncheck();
  await screenshot(page, '화면_10-3_집계');
  await button(page, '본문 다시 보기').click();

  // 찾기: 빠뜨린 "맹자"를 찾아가 표시한다
  await tab(page, '찾기').click();
  await page.getByLabel('본문에서 찾을 말').fill('맹자');
  await expect(page.locator('.found-count')).toHaveText('2건 가운데 1건 표시됨 (인물)');
  const hits = page.getByRole('list', { name: '찾은 결과' }).getByRole('listitem');
  await expect(hits.nth(0)).toContainText('표시됨: 인물');
  await expect(hits.nth(1)).toContainText('표시되지 않음');
  await hits.nth(1).getByRole('button').first().click();
  await expect(page.locator('.overlay.found.on')).toBeInViewport();
  await screenshot(page, '화면_10-1_찾기');
  await button(page, '표시하기').click();
  const menu = page.getByRole('dialog', { name: '태그 붙이기' });
  await menu.getByRole('radio', { name: '인물', exact: true }).check();
  await menu.getByRole('button', { name: '태그 붙이기' }).click();
  await tab(page, '찾기').click();
  await expect(page.locator('.found-count')).toHaveText('2건 가운데 2건 표시됨 (인물)');
  await button(page, '점검 기록 한 줄 복사').click();
  expect(await copied(page)).toBe('| 맹자 | 2 | 2 |  |');
  await page.getByLabel('정규 표현식으로 찾기').check();
  await page.getByLabel('본문에서 찾을 말').fill('맹자|순자');
  await expect(page.locator('.found-count')).toContainText('5건 가운데 2건');

  const { text } = await save(page);
  expect(text).toContain('<span from="#p1" to="#p2">1구획</span>');
  expect(xmllintErrors([text])).toEqual([0]);
});

test('활동 10-5: 구획을 보내고, 짝이 의견을 달고, 하나씩 정한다', async ({ page, browser }) => {
  await openPractice(page);
  await tab(page, '구획').click();
  await page.locator('.side').getByLabel('끝').selectOption({ index: 2 });
  await button(page, '구획으로 정하기').click();
  await mark(page, '맹자', '인물');
  await mark(page, '『순자』', '서명');
  await mark(page, '아이', '인물');

  // 꾸러미 만들기
  await button(page, '동료 검토').click();
  const dialog = page.getByRole('dialog', { name: '동료 검토' });
  await expect(dialog.getByRole('radio', { name: /의견 받기/ })).toBeChecked();
  await expect(dialog.getByLabel('검토받을 구획')).toContainText('1구획 (나의 표시 3건)');
  const packed = await downloaded(page, button(page, '검토 꾸러미 만들기'));
  expect(packed.name).toBe('검토꾸러미_맹자와순자_1구획.json');
  await expect(page.getByRole('dialog')).toContainText('나의 표시 3건과 함께');

  // 짝의 컴퓨터
  const other = await browser.newContext({ acceptDownloads: true });
  const partner = await other.newPage();
  await withoutPickers(partner);
  await partner.goto(page.url());
  await partner.getByText('스키마 표와 동료 검토').click();
  await partner.getByLabel('짝이 보낸 파일 열기').setInputFiles(upload(packed));
  await expect(partner.locator('.reader .tag')).toHaveCount(3);
  await expect(partner.locator('.opinion-rules')).toContainText('편의 이름까지 하나로 표시한다');
  await button(partner, '검토 결과 내보내기').click();
  await expect(partner.locator('.toast')).toContainText('일치한 표시의 수를 먼저');
  await partner.getByLabel('규칙서와 일치한 표시의 수').fill('2');
  await partner.getByLabel('내 이름이나 별명').fill('나래');
  // 빠뜨림
  await pick(partner, '순자');
  await partner.getByLabel('제안하는 범주').selectOption('인물');
  await expect(button(partner, '의견 더하기')).toBeDisabled();
  await partner.getByLabel('규칙서의 근거').fill('특정한 사람을 가리키는 이름');
  await button(partner, '의견 더하기').click();
  // 범위: 표시를 누르고 새 구간을 끈다
  await clickTag(partner, '『순자』');
  await expect(partner.getByRole('radio', { name: '범주', exact: true })).toBeChecked();
  await partner.getByRole('radio', { name: '범위', exact: true }).check();
  await pick(partner, '『순자』', '의 「성악」 편');
  await partner.getByLabel('규칙서의 근거').fill('편의 이름까지 하나로 표시한다');
  await button(partner, '의견 더하기').click();
  // 범주
  await clickTag(partner, '아이');
  await partner.getByRole('radio', { name: '범주', exact: true }).check();
  await partner.getByLabel('제안하는 범주').selectOption('주장');
  await partner.getByLabel('규칙서의 근거').fill('특정한 사람이 아니다');
  await button(partner, '의견 더하기').click();
  await expect(partner.getByRole('list', { name: '단 의견' }).getByRole('listitem')).toHaveCount(3);
  await screenshot(partner, '화면_10-4_의견달기', 1100);
  // 다섯 건을 넘으면 알리되 막지 않는다
  for (let i = 0; i < 3; i++) {
    await partner.getByRole('radio', { name: '빠뜨림', exact: true }).check();
    await pick(partner, '맹자가', '맹자가');
    await partner.getByLabel('제안하는 범주').selectOption('인물');
    await partner.getByLabel('규칙서의 근거').fill('이름');
    await button(partner, '의견 더하기').click();
  }
  await expect(partner.locator('.opinion-form .ask')).toContainText('다섯 건을 넘었습니다');
  for (let i = 0; i < 3; i++) await button(partner, '의견 4 빼기').click();
  // 창이 닫혀도 이어서 할 수 있다
  await partner.waitForTimeout(500);
  await partner.reload();
  await partner.getByText('스키마 표와 동료 검토').click();
  await button(partner, '하던 검토 이어서 하기').click();
  await expect(partner.getByRole('list', { name: '단 의견' }).getByRole('listitem')).toHaveCount(3);
  await partner.getByLabel('규칙서만으로 판단할 수 없었던 구절').fill('“어떤 이”를 인물로 볼지');
  const result = await downloaded(partner, button(partner, '검토 결과 내보내기'));
  expect(result.name).toBe('검토결과_맹자와순자_1구획_나래.json');
  await other.close();

  // 결과 가져오기: 일치한 건수가 먼저 보인다
  await page.getByRole('dialog').getByRole('button', { name: '닫기' }).click();
  await button(page, '동료 검토').click();
  await page.getByLabel('검토 결과 가져오기').setInputFiles(upload(result));
  const side = page.locator('.side');
  await expect(side.locator('.agreed-box')).toContainText('3건 가운데 2건');
  await expect(side.locator('.agreed-box')).toContainText('“어떤 이”를 인물로 볼지');
  await expect(tab(page, '제안 3')).toBeVisible();
  await expect(page.locator('.overlay.proposal')).not.toHaveCount(0);
  await screenshot(page, '화면_10-5_검토결과', 1000);
  await expect(button(page, /모두 받아들임/)).toHaveCount(0);

  await button(page, '받아들임').click();
  await expect(tab(page, '제안 2')).toBeVisible();
  await button(page, '받아들임').click();
  await expect(page.locator('.reader .tag', { hasText: '『순자』의 「성악」 편' })).toHaveCount(1);
  await page.getByLabel(/이유 한 줄/).fill('일반 명사도 인물로 보기로 했다');
  await button(page, '받아들이지 않음').click();
  await expect(side.locator('.left-count')).toContainText('모든 제안을 정했습니다');
  // 되돌리면 문서와 카드가 함께 돌아온다
  await button(page, '되돌리기').click();
  await expect(tab(page, '제안 1')).toBeVisible();
  await button(page, '다시 하기').click();
  await expect(tab(page, '제안')).toBeVisible();

  const record = await downloaded(page, button(page, '판정 기록 저장'));
  expect(record.name).toBe('검토기록.csv');
  const rows = decodeText(new Uint8Array(record.bytes)).text.trim().split('\n');
  expect(rows).toHaveLength(4);
  expect(rows[3]).toContain('받아들이지 않음');
  expect(rows[3]).toContain('일반 명사도 인물로 보기로 했다');
  const { text } = await save(page);
  expect(text).toContain('resp="#동료제안"');
  expect(xmllintErrors([text])).toEqual([0]);

  // 문서를 다시 열어도 정한 것이 남아 있다
  await button(page, '처음으로').click();
  await page
    .getByLabel('TEI 파일 열기')
    .setInputFiles(upload({ name: 'a.xml', bytes: Buffer.from(text) }));
  await tab(page, '제안').click();
  await expect(side.locator('.counts')).toContainText('받아들임 2');
});
