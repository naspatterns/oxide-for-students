/** 12주차 활동 12-1–12-3을 학생이 하는 순서대로 밟는다. */
import { readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';
import { parseCsv } from '../src/core/annotations/csv.ts';
import { decodeText } from '../src/core/base/decode.ts';
import { sample, xmllintErrors } from '../tests/helpers/index.ts';
import {
  button,
  clickTag,
  copied,
  expect,
  isValid,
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

/** 11주차의 검토를 마친 글. 단위 테스트가 만들고 지킨다. */
const start = readFileSync('tests/fixtures/맹자순자_11주차.xml', 'utf8');
const side = (page: Page) => page.locator('.side');
const names = (page: Page) => page.getByRole('region', { name: '이름 모아 보기' });
const form = (page: Page) => page.getByRole('form', { name: '전거 항목' });
const text = (bytes: Buffer) => decodeText(new Uint8Array(bytes)).text;

/** 고른 이름으로 항목 하나를 만든다. */
async function entry(page: Page, pick: string, fields: Record<string, string> = {}) {
  await names(page).getByRole('checkbox', { name: pick, exact: true }).check();
  await button(page, '새 항목으로 만들기').click();
  for (const [label, value] of Object.entries(fields))
    await form(page).getByLabel(label, { exact: true }).fill(value);
  await button(page, '항목 만들기').click();
  await expect(form(page)).toBeHidden();
}
/** 강의 해설 (9)의 네 항목. */
async function entries(page: Page) {
  await entry(page, '맹자', { 설명: '전국 시대의 사상가. 본성은 선하다고 하였다.' });
  await entry(page, '순자');
  await names(page).getByRole('checkbox', { name: '어떤 이' }).check();
  await button(page, '새 항목으로 만들기').click();
  await form(page).getByLabel('대표 이름').fill('이름이 밝혀지지 않은 논자');
  await form(page).getByLabel('식별자', { exact: true }).fill('논자 미상');
  await form(page)
    .getByLabel(/묶은 이름들/)
    .fill('어떤 이');
  await button(page, '항목 만들기').click();
  await expect(form(page).getByRole('alert')).toContainText('빈칸을 쓸 수 없습니다');
  await form(page).getByLabel('식별자', { exact: true }).fill('논자_미상');
  await button(page, '항목 만들기').click();
  await page.getByLabel('모아 볼 범주').selectOption('서명');
  await names(page).getByRole('checkbox', { name: '『순자』의 「성악」 편' }).check();
  await button(page, '새 항목으로 만들기').click();
  await expect(form(page).getByLabel('종류')).toHaveValue('저작');
  await form(page).getByLabel('대표 이름').fill('순자');
  // 사람 순자가 이미 있으므로 구별하는 말이 붙는다
  await expect(form(page).getByLabel('식별자', { exact: true })).toHaveValue('순자_책');
  await form(page)
    .getByLabel(/묶은 이름들/)
    .fill('『순자』의 「성악」 편');
  await button(page, '항목 만들기').click();
  await page.getByLabel('모아 볼 범주').selectOption('인물');
}
const rowsOf = (page: Page, name: string) =>
  page.getByRole('table', { name }).locator('tbody tr').allInnerTexts();

test('강의 해설 (9): 이름을 묶고 연결하고, 세고, 표로 꺼낸다', async ({ page }) => {
  await withoutPickers(page);
  await watchClipboard(page);
  await page.goto('./');
  await openPractice(page);
  await button(page, '처음으로').click();
  await page
    .getByLabel('TEI 파일 열기')
    .setInputFiles(upload({ name: '맹자순자.xml', bytes: Buffer.from(start) }));
  await isValid(page);

  await tab(page, '전거').click();
  const list = names(page).getByRole('list', { name: '표시된 구절' }).getByRole('listitem');
  await expect(list).toHaveCount(4);
  await expect(list.nth(0)).toContainText('맹자');
  await expect(list.nth(0)).toContainText('2건');
  await entries(page);
  await isValid(page);
  await button(page, '닫기').click();
  await screenshot(page, '화면_12-2_이름모아보기', 860);

  // 글자가 같은 것은 한꺼번에, 호칭은 문맥을 읽고 하나씩
  await button(page, '한꺼번에 연결하기 (6건)').click();
  await expect(page.locator('.toast')).toContainText(
    '6건을 연결했습니다. 연결되지 않은 표시가 1건 남았습니다',
  );
  const left = page.getByRole('region', { name: '연결되지 않은 표시' });
  const which = left.getByLabel('“두 선생”이(가) 가리키는 대상');
  await left
    .getByRole('button', { name: /두 선생/ })
    .first()
    .click();
  await expect(page.locator('.reader .tag.selected')).toHaveText('두 선생');
  const link = side(page).getByLabel('“두 선생”이(가) 가리키는 대상');
  await link.selectOption('순자');
  await link.selectOption('맹자');
  await expect(side(page).locator('.chip')).toHaveText(['맹자×', '순자×']);
  await button(page, '이름 목록으로').click();
  await expect(which).toHaveCount(0);
  await expect(button(page, '연결되지 않은 표시 0건')).toBeVisible();

  // 같은 이름의 자리들을 본문에서 차례로 본다
  await button(page, '맹자 2건 보기').click();
  await names(page).locator('.place').first().click();
  await expect(page.locator('.tour')).toContainText('2건 가운데 1번째');
  await button(page, '다음 자리').click();
  await expect(page.locator('.tour')).toContainText('2번째');
  await expect(page.locator('.reader .tag.selected')).toHaveText('맹자');

  await button(page, '집계').click();
  await expect(page.locator('.big-number')).toHaveText('9');
  const counts = (n: string[]) =>
    expect
      .poll(async () =>
        (await rowsOf(page, '대상별 횟수의 표')).map((r) => {
          const cells = r.split('\t');
          return `${cells[0]} ${cells.at(-1)}`;
        }),
      )
      .toEqual(n);
  await counts(['맹자 3', '순자 3', '논자_미상 1', '순자_책 1']);
  await page.getByLabel(/cert 낮음 빼고 세기/).check();
  await counts(['맹자 3', '순자 3', '순자_책 1', '논자_미상 0']);
  await page.getByLabel(/cert 낮음 빼고 세기/).uncheck();
  await page.getByLabel('셀 범주').selectOption('서명');
  await counts(['순자_책 1']);
  await button(page, '대상별 표 복사').click();
  expect(await copied(page)).toContain('| 순자_책 | 순자 | 저작 | 1 |');

  await button(page, '데이터 꺼내기').click();
  await expect(page.getByLabel(/같은 문단에 나타남 \(4쌍\)/)).toBeChecked();
  await page.getByLabel(/같은 구획에 나타남 \(6쌍\)/).check();
  const got: Record<string, string> = {};
  page.on('download', (d) => {
    void d.path().then((p) => {
      got[d.suggestedFilename()] = text(readFileSync(p));
    });
  });
  await button(page, '표 세 개 꺼내기').click();
  await expect(async () =>
    expect(Object.keys(got).sort()).toEqual(['관계표.csv', '전거표.csv', '표시목록.csv']),
  ).toPass();
  await button(page, 'JSON 하나로 꺼내기').click();
  await expect(async () => expect(got['데이터.json']).toBeTruthy()).toPass();
  const marks = parseCsv(got['표시목록.csv']!);
  expect(marks).toHaveLength(10);
  expect(marks.find((r) => r[6] === '두 선생')?.[7]).toBe('맹자 순자');
  expect(parseCsv(got['관계표.csv']!)).toHaveLength(7);
  expect(parseCsv(got['전거표.csv']!)[1]?.slice(0, 4)).toEqual([
    '맹자',
    '맹자',
    '인물',
    '두 선생(함께)',
  ]);

  if (process.env.SCREENS) await sheet(page, marks);

  // 식별자를 바꾸면 연결도 함께 바뀐다
  await tab(page, '전거').click();
  await side(page)
    .getByRole('button', { name: /논자_미상/ })
    .click();
  await form(page).getByLabel('식별자', { exact: true }).fill('어떤이');
  await button(page, '고친 대로 두기').click();
  await expect(page.locator('.toast')).toContainText('연결된 표시 1건도 함께');
  await isValid(page);
  const { text: xml } = await save(page);
  expect(xml).toContain('ref="#어떤이"');
  expect(xml).not.toContain('논자_미상');
  expect(xmllintErrors([xml])).toEqual([0]);
});

/** [화면 12-3]은 스프레드시트의 화면이다. 꺼낸 파일의 내용을 같은 모양의 표로 그려 갈무리한다. */
async function sheet(page: Page, rows: readonly string[][]) {
  const view = await page.context().newPage();
  await view.setViewportSize({ width: 1280, height: 420 });
  await view.setContent('<table></table>');
  await view.evaluate((rows) => {
    const style = document.createElement('style');
    style.textContent =
      'body{margin:0;font:14px system-ui}table{border-collapse:collapse;width:100%}td{border:1px solid #d5d5d5;padding:5px 8px}tr:first-child td,td:first-child{background:#f3f3f3;color:#555;text-align:center}tr:nth-child(2) td{font-weight:700}';
    document.head.append(style);
    const table = document.querySelector('table')!;
    const letters = ['', ...rows[0]!.map((_, i) => String.fromCharCode(65 + i))];
    for (const cells of [letters, ...rows.map((r, i) => [String(i + 1), ...r])]) {
      const tr = table.insertRow();
      for (const c of cells) tr.insertCell().textContent = c;
    }
  }, rows);
  await view.screenshot({ path: 'docs/screens/화면_12-3_표시목록.png' });
  await view.close();
}

test('프로젝트 폴더: 05_데이터에 표를 두고, 고친 뒤 다시 꺼내면 바뀐 행만 달라진다', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ baseURL: baseURL!, locale: 'ko-KR' });
  const page = await context.newPage();
  const inside = await withFolder(page, [
    ['03_인코딩', '맹자순자.xml', start],
    ['04_규칙서', '스키마표.csv', sample('스키마표_맹자순자.csv')],
    ['05_데이터', '답이될표.csv', '내가 만든 표\r\n'],
  ]);
  await page.goto('./');
  await button(page, /^프로젝트 폴더 열기/).click();
  await button(page, '맹자순자.xml').click();
  await isValid(page);
  // 켜기 전에는 보이지 않는다
  await expect(tab(page, '전거')).toHaveCount(0);
  await expect(button(page, '데이터 꺼내기')).toHaveCount(0);
  await button(page, '더 보기').click();
  await page.getByLabel(/전거 표와 데이터 꺼내기/).check();
  await page.keyboard.press('Escape');
  await entries(page);
  await button(page, /^한꺼번에 연결하기/).click();

  const out = async () => {
    await button(page, '데이터 꺼내기').click();
    await button(page, '표 세 개 꺼내기').click();
    await expect(page.locator('.toast')).toContainText('05_데이터에 표시목록.csv');
    const files = await inside('05_데이터');
    await button(page, '닫기').click();
    return files;
  };
  const first = await out();
  expect(Object.keys(first).sort()).toEqual([
    '관계표.csv',
    '답이될표.csv',
    '전거표.csv',
    '표시목록.csv',
  ]);
  expect(first['답이될표.csv']).toBe('내가 만든 표\r\n');
  expect(await out()).toEqual(first);
  await tab(page, '태그').click();
  // 바깥의 “주장”이 아니라 안쪽의 이름을 누른다
  await clickTag(page, /^두 선생$/);
  await side(page).getByLabel('“두 선생”이(가) 가리키는 대상').selectOption('맹자');
  const second = await out();
  const lines = (f: Record<string, string>) => f['표시목록.csv']!.split('\r\n');
  expect(lines(second).filter((l, i) => l !== lines(first)[i])).toHaveLength(1);

  // 나뉜 항목을 합친다
  await tab(page, '전거').click();
  await side(page)
    .getByRole('button', { name: /논자_미상/ })
    .click();
  await form(page)
    .getByLabel(/두 항목으로 나뉘었다면/)
    .selectOption('맹자');
  await expect(side(page).getByRole('heading', { name: '전거 표 3개 항목' })).toBeVisible();
  await expect(side(page).getByRole('button', { name: /맹자/ })).toContainText('4건');
  await isValid(page);
  await context.close();
});
