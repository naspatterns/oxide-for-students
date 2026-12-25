/** 11주차 활동 11-1–11-3을 학생이 하는 순서대로 밟는다. 채팅 AI의 답은 견본을 쓴다. */
import type { Page } from '@playwright/test';
import { decodeText } from '../src/core/base/decode.ts';
import { sample, xmllintErrors } from '../tests/helpers/index.ts';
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
  withFolder,
  withoutPickers,
} from './helpers.ts';

test.beforeEach(async ({ page }) => {
  await withoutPickers(page);
  await watchClipboard(page);
  await page.goto('./');
});

const side = (page: Page) => page.locator('.side');
const text = (f: { bytes: Buffer }) => decodeText(new Uint8Array(f.bytes)).text;

async function take(page: Page, way = '', answer = sample('AI답_맹자순자.txt')) {
  await button(page, '제안 가져오기').click();
  const dialog = page.getByRole('dialog', { name: '제안 가져오기' });
  await dialog.getByLabel('서비스와 모델').fill('교내 서비스');
  if (way) await dialog.getByLabel('요청 방식').fill(way);
  await dialog.getByLabel(/그대로 붙여 넣으세요/).fill(answer);
  await dialog.getByRole('button', { name: '가져오기', exact: true }).click();
  await expect(dialog).toBeHidden();
}

test('강의 해설 (7): 열한 건을 가져와 하나씩 정하고 기록을 남긴다', async ({ page }) => {
  await openPractice(page);
  await tab(page, '제안').click();
  await button(page, '제안 가져오기').click();
  const dialog = page.getByRole('dialog', { name: '제안 가져오기' });
  // 형식에 맞지 않는 답이면 다시 부탁하는 말을 준다
  await dialog.getByLabel(/그대로 붙여 넣으세요/).fill('제안드릴 것이 많습니다.');
  await dialog.getByRole('button', { name: '가져오기', exact: true }).click();
  await expect(dialog.locator('.ask')).toContainText('한 줄에 한 건씩');
  await dialog.getByRole('button', { name: '견본의 답 넣기' }).click();
  await expect(dialog.getByRole('status')).toContainText('제안 11건을 읽을 수 있습니다');
  await dialog.getByRole('button', { name: '가져오기', exact: true }).click();

  await expect(page.locator('.toast')).toContainText('본문에서 찾지 못한 것이 1건');
  await expect(tab(page, '제안 10')).toBeVisible();
  await expect(side(page).locator('.aside-group').first()).toContainText(
    '그는 사람이 나면서부터 이익을 좋아한다고 보았다',
  );
  // 정하기 전에는 본문 위의 점선일 뿐 파일에 없다
  await expect(page.locator('.overlay.proposal')).toHaveCount(10);
  await expect(page.locator('.reader .tag')).toHaveCount(0);
  await expect(button(page, /모두/)).toHaveCount(0);

  const card = side(page).locator('.proposal-card');
  const reason = card.getByLabel(/이유 한 줄/);
  const accept = card.getByRole('button', { name: '받아들임', exact: true });
  const refuse = card.getByRole('button', { name: '받아들이지 않음' });
  await expect(card).toContainText('특정한 사람을 가리키는 이름. 대명사("그")는 표시하지 않는다.');
  await reason.fill('특정한 사람의 이름이다');
  await accept.click();
  await expect(page.locator('.reader .tag')).toHaveCount(1);
  await expect(card.locator('blockquote')).toHaveText('사람의 본성이 선하다');
  await reason.fill('저자의 견해가 아니라 맹자의 견해이다');
  await refuse.click();
  await expect(card.locator('blockquote')).toHaveText('아이');
  await refuse.click();
  await expect(card.locator('blockquote')).toHaveText('순자');
  await screenshot(page, '화면_11-4_제안카드', 940);
  await accept.click();

  // 『순자』: 본문에서 끌어 범위를 넓힌다
  await expect(card.locator('blockquote')).toHaveText('『순자』');
  await card.getByRole('button', { name: '고쳐서 받아들임' }).click();
  await card.getByRole('button', { name: '고친 대로 받아들임' }).click();
  await expect(page.locator('.toast')).toContainText('아직 바꾼 것이 없습니다');
  await drag(page, '『순자』', '의 「성악」 편');
  await expect(card.getByLabel(/^구절/)).toHaveValue('『순자』의 「성악」 편');
  await reason.fill('편의 이름까지 하나로 표시한다');
  await card.getByRole('button', { name: '고친 대로 받아들임' }).click();
  await accept.click();
  await expect(card.locator('blockquote')).toHaveText('어떤 이');
  await reason.fill('규칙서에 기준이 없다');
  await card.getByRole('button', { name: /보류$/ }).click();
  for (const quote of [
    '맹자',
    '순자',
    '나는 이 풀이가 두 선생의 다툼을 너무 쉽게 덮는다고 생각한다',
  ]) {
    await expect(card.locator('blockquote')).toHaveText(quote);
    await accept.click();
  }
  await expect(side(page).locator('.left-count')).toContainText('모든 제안을 정했습니다');
  await expect(side(page).locator('.counts')).toHaveText(
    '제안 11 · 받아들임 6 · 고쳐서 1 · 받아들이지 않음 2 · 보류 1',
  );
  await expect(page.locator('.overlay.proposal')).toHaveCount(0);

  // 지나친 것을 손으로 더한다
  await mark(page, '두 선생', '인물');
  await tab(page, '제안').click();
  await expect(side(page)).toContainText('손으로 더한 표시 1건');
  await button(page, '사용 기록 한 줄 복사').click();
  expect(await copied(page)).toMatch(
    /^\| 글 전체 \| [\d-]{10} \| 견본의 답 \| 11 \| 6 \| 1 \| 2 \| 1 \| 1 \| 1 \|$/,
  );
  await button(page, '집계').click();
  await expect(page.locator('.big-number')).toHaveText('9');
  await expect(
    page.getByRole('table', { name: '구획과 범주의 표' }).getByRole('row').last(),
  ).toHaveText('글 전체61119');
  await isValid(page);

  const record = await downloaded(page, button(page, '판정 기록 저장'));
  expect(record.name).toBe('AI판정기록.csv');
  const rows = text(record).trim().split('\n');
  expect(rows).toHaveLength(12);
  expect(rows[6]).toContain('고쳐서 받아들임,구절: 『순자』의 「성악」 편');
  const saved = await save(page);
  expect(saved.text).toContain('resp="#AI제안"');
  expect(saved.text).toContain('<name>견본의 답</name>');
  expect(xmllintErrors([saved.text])).toEqual([0]);

  // 다른 컴퓨터: 파일과 기록만으로 이어 한다
  await page.evaluate(() => localStorage.removeItem('oxide-for-students:proposals'));
  await button(page, '처음으로').click();
  await page
    .getByLabel('TEI 파일 열기')
    .setInputFiles(upload({ name: 'a.xml', bytes: Buffer.from(saved.text) }));
  await tab(page, '제안').click();
  await expect(side(page)).toContainText('아직 가져온 제안이 없습니다');
  await page.getByLabel('판정 기록 다시 열기').setInputFiles(upload(record));
  await expect(side(page).locator('.counts')).toContainText('받아들임 6 · 고쳐서 1');
});

test('활동 11-1과 11-3: 내 표시를 숨기고 물어 견주고, 예시를 빼고 다시 묻는다', async ({
  page,
}) => {
  await openPractice(page);
  // 두 구획: 앞의 두 문단과 셋째 문단
  await tab(page, '구획').click();
  await side(page).getByLabel('끝').selectOption({ index: 1 });
  await button(page, '구획으로 정하기').click();
  await button(page, '구획으로 정하기').click();
  await mark(page, '맹자', '인물');
  await mark(page, '『순자』', '서명');
  await mark(page, '어떤 이', '인물');
  await mark(page, '두 선생', '인물');

  await tab(page, '제안').click();
  await button(page, '요청문 만들기').click();
  await page.getByLabel('제안을 받을 구획').selectOption('2구획');
  const parts = page.getByRole('list', { name: '요청문의 다섯 부분' });
  await expect(parts.locator('h3')).toHaveCount(5);
  await page.getByLabel(/내 표시는 숨기고 만들기/).check();
  const examples = parts.getByRole('listitem', { name: '예시' });
  await expect(examples).toContainText('『순자』 | 서명');
  await expect(examples).not.toContainText('어떤 이');
  await expect(examples).not.toContainText('두 선생');
  await screenshot(page, '화면_11-2_요청문', 1250);
  await examples.getByLabel(/『순자』/).uncheck();
  await button(page, '요청문 복사').click();
  const asked = await copied(page);
  expect(asked).toMatch(
    /^\[과제\][\s\S]*\[규칙\][\s\S]*\[예시\][\s\S]*\[본문\][\s\S]*\[답의 형식\]/,
  );
  expect(asked).not.toContain('『순자』 | 서명');
  await button(page, '요청문 복사').click();
  expect(await copied(page)).toBe(asked);
  await page.getByLabel('없음(제로샷)').check();
  await expect(examples).toContainText('없음. [규칙]만 보고 판단하라.');
  await page.getByLabel('범주마다 여러 건(퓨샷)').check();

  const answer = `네, 찾아보았습니다.

| 문단 번호 | 구절 | 범주 | 확신 | 이유 |
|---|---|---|---|---|
| 3 | 어떤 이 | 인물 | 보통 | 논자이다 |
| 3 | 맹자 | 인물 | 높음 | 이름이다 |
| 3 | 두 사람은 어긋나지 않는다 | 주장 | 낮음 | 요약이다 |
| 3 | 밭 | 비유 | 낮음 | 견주는 말이다 |`;
  await take(page, '', answer);
  await expect(tab(page, '제안 1')).toBeVisible();
  await expect(side(page)).toContainText('나도 똑같이 표시한 곳 1건');
  await expect(side(page)).toContainText('스키마 표에 없는 범주의 제안 1건');
  await button(page, '견주어 보기').click();
  const table = page.getByRole('table', { name: '여러 차례의 결과' });
  const cells = (n: number) => table.locator('tbody tr').nth(n).locator('td');
  await expect(cells(0)).toHaveText(['1', '0', '1', '1', '1']);

  // 예시를 빼고 다시 물은 결과를 나란히 놓는다
  await take(
    page,
    '제로샷',
    `${answer}\n| 3 | 순자 | 인물 | 높음 | 이름이다 |\n| 3 | 두 선생 | 인물 | 낮음 | 부르는 말 |`,
  );
  await button(page, '견주어 보기').click();
  await expect(cells(0)).toHaveText(['1', '0', '1', '1', '1']);
  await expect(cells(1)).toHaveText(['2', '0', '0', '2', '1']);
  await expect(page.getByRole('region', { name: 'AI만 제안' })).toContainText('순자');
  await screenshot(page, '화면_11-3_견주어보기', 900);
  await button(page, '표 복사').click();
  expect((await copied(page)).split('\n').at(-1)).toBe(
    '| 제로샷 · 교내 서비스 | 2 | 0 | 0 | 2 | 1 |',
  );

  // AI만 제안한 것을 누르면 카드가 열린다
  await page
    .getByRole('region', { name: 'AI만 제안' })
    .getByRole('button', { name: /순자/ })
    .click();
  await expect(side(page).locator('.proposal-card blockquote')).toHaveText('순자');
  await side(page).getByRole('button', { name: '받아들임', exact: true }).click();
  // 나만, 또는 함께 표시한 것을 누르면 본문의 그 자리로 간다
  await page
    .getByRole('region', { name: '나와 AI가 모두 표시' })
    .getByRole('button')
    .last()
    .click();
  await expect(page.locator('.reader .tag.selected')).toHaveText('두 선생');

  // 표에 없는 범주도 카드로 옮겨 고쳐서 받아들일 수 있다
  await tab(page, /^제안/).click();
  await button(page, '카드로 옮겨 범주 고르기').click();
  const card = side(page).locator('.proposal-card');
  await card.getByRole('button', { name: '고쳐서 받아들임' }).click();
  await card.getByLabel('범주', { exact: true }).selectOption('주장');
  await card.getByRole('button', { name: '고친 대로 받아들임' }).click();
  await expect(page.locator('.reader .tag', { hasText: /^밭$/ })).toHaveCount(1);
  await clickTag(page, '밭');
  await isValid(page);
  const { text: xml } = await save(page);
  expect(xmllintErrors([xml])).toEqual([0]);
});

test('프로젝트 폴더: 답의 사본은 02_주석에, 판정 기록은 05_데이터에 이어 쓴다', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ baseURL: baseURL!, locale: 'ko-KR' });
  const page = await context.newPage();
  const head =
    '구획,날짜,서비스와 모델,요청 방식,문단,구절,제안 범주,확신,결정,고친 내용,제안의 이유,판정의 이유,종류';
  const other = '다른 글,2027-05-01,어떤 모델,퓨샷,1,없는 구절,인물,높음,받아들임,,,,빠뜨림';
  const inside = await withFolder(page, [
    ['03_인코딩', '맹자순자.xml', sample('연습_맹자순자.xml')],
    ['04_규칙서', '스키마표.csv', sample('스키마표_맹자순자.csv')],
    ['04_규칙서', '규칙서_1판.md', sample('규칙서_맹자순자.md')],
    ['05_데이터', 'AI판정기록.csv', `\uFEFF${head}\r\n${other}\r\n`],
  ]);
  await page.goto('./');
  await button(page, /^프로젝트 폴더 열기/).click();
  await button(page, '맹자순자.xml').click();
  await isValid(page);
  await button(page, '더 보기').click();
  await page.getByLabel(/AI의 제안/).check();
  await page.keyboard.press('Escape');
  for (let i = 0; i < 2; i++) {
    await button(page, '제안 가져오기').click();
    const dialog = page.getByRole('dialog', { name: '제안 가져오기' });
    await dialog.getByRole('button', { name: '견본의 답 넣기' }).click();
    await dialog.getByLabel(/답의 사본도 남기기/).check();
    await dialog.getByRole('button', { name: '가져오기', exact: true }).click();
    await expect(tab(page, `제안 ${(i + 1) * 10}`)).toBeVisible();
  }
  await expect(async () =>
    expect(Object.keys(await inside('02_주석')).sort()).toEqual([
      'AI제안_글전체.md',
      'AI제안_글전체_2.md',
    ]),
  ).toPass();
  expect((await inside('02_주석'))['AI제안_글전체.md']).toBe(sample('AI답_맹자순자.txt'));

  const record = async () => (await inside('05_데이터'))['AI판정기록.csv']!.trim().split('\r\n');
  await button(page, '판정 기록 저장').click();
  await expect(page.locator('.toast')).toContainText('05_데이터에 AI판정기록.csv');
  const first = await record();
  expect(first).toHaveLength(2 + 22);
  expect(first[1]).toBe(other);
  // 하나를 정하고 다시 저장하면 그 줄만 달라진다
  await side(page).getByRole('button', { name: '받아들임', exact: true }).click();
  await button(page, '닫기').click();
  await button(page, '판정 기록 저장').click();
  await expect(page.locator('.toast')).toContainText('05_데이터에 AI판정기록.csv');
  const second = await record();
  expect(second).toHaveLength(first.length);
  expect(second.filter((r, i) => r !== first[i])).toHaveLength(1);
  await context.close();
});
