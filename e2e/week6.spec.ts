/** 6주차 실습 6-2, 6-4, 6-5를 학생이 하는 순서대로 밟는다. */
import type { Page } from '@playwright/test';
import { changedLines, xmllintErrors } from '../tests/helpers/index.ts';
import {
  button,
  clickTag,
  drag,
  expect,
  isValid,
  save,
  screenshot,
  test,
  withoutPickers,
} from './helpers.ts';

test.beforeEach(async ({ page }) => {
  await withoutPickers(page);
  await page.goto('./');
});

const menuOf = (page: Page) => page.getByRole('dialog', { name: '구조 메뉴' });
const outlineOf = (page: Page) => page.getByRole('group', { name: '개요' });
const rows = (page: Page) => outlineOf(page).locator('.outline-unit > .outline-row .outline-go');

test('실습 6-2: 견본 가의 다섯 발언을 화면에서 인코딩한다', async ({ page }) => {
  await button(page, '견본 가').click();
  await isValid(page);
  const start = (await save(page)).text;
  const menu = menuOf(page);

  // ① 시연: 첫 발언 전체를 고르고, 갈래와 단위를 고르고, 화자를 지정한다
  await drag(page, '스승: 너는', '말할 수 있느냐?');
  await expect(menu).toContainText('갈래를 고르면 그 갈래의 단위가 나옵니다');
  await menu.getByRole('radio', { name: '대화' }).check();
  await expect(menu.getByRole('radio', { name: /발언/ })).toBeChecked();
  await expect(menu.getByLabel(/화자 지정/)).toHaveValue('스승');
  await expect(menu.getByRole('checkbox', { name: /화자의 이름/ })).toBeChecked();
  await screenshot(page, '화면_6-1_구조메뉴');
  await button(page, '발언으로 묶기').click();
  await isValid(page);
  await expect(rows(page)).toHaveText([/^발언 1스승/]);

  // ② 나머지 발언: 갈래는 다시 고르지 않아도 된다. 끝을 조금 놓쳐도 줄 전체를 쓴다
  const lines: [string, string, string][] = [
    ['제자: 제가', '말할 수 있습니다', '제자'],
    ['스승: 어제', '하겠느냐?', '스승'],
    ['제자: 기억', '그렇습니다.', '제자'],
    ['스승: 그렇다면', '기억한 것이냐?', '스승'],
  ];
  const saved = [start, (await save(page)).text];
  for (const [from, to, who] of lines) {
    await drag(page, from, to);
    await expect(menu.getByLabel(/화자 지정/)).toHaveValue(who);
    await button(page, '발언으로 묶기').click();
    await expect(menu).toBeHidden();
    await isValid(page);
    saved.push((await save(page)).text);
  }

  // ③ 개요: 다섯 발언이 차례로 놓이고 화자가 번갈아 나타난다
  await expect(rows(page)).toHaveText(
    ['스승', '제자', '스승', '제자', '스승'].map((who, i) => new RegExp(`^발언 ${i + 1}${who}`)),
  );
  await expect(page.locator('.outline-summary')).toContainText('발언 5개 · 화자 2명');
  await expect(page.locator('.outline-summary')).toContainText('모든 줄이 단위 안에 들어갔습니다');
  await rows(page).nth(2).click();
  await expect(page.locator('.reader .group.selected')).toContainText('어제 본 것을');
  await screenshot(page, '화면_6-2_개요보기');

  // 걸음마다 유효하고, 발언 하나를 묶은 차이는 그 발언의 줄뿐이다
  expect(xmllintErrors(saved)).toEqual(saved.map(() => 0));
  expect(changedLines(saved[3]!, saved[4]!)).toEqual({ added: 4, removed: 1 });
  expect(saved[5]!.match(/<sp [^>]*who="#(스승|제자)"/g)).toHaveLength(5);
  expect(saved[5]!.match(/<speaker>/g)).toHaveLength(5);

  // 되돌리기와 풀기
  await button(page, '발언 풀기').click();
  await expect(rows(page)).toHaveCount(4);
  await isValid(page);
  await button(page, '되돌리기').click();
  expect((await save(page)).text).toBe(saved[5]);
});

const MINE = `파이드로스와 소크라테스가 강가에 앉았다.
소크라테스: 글로 적힌 말은 그림과 같다네.
물어보아도 늘 같은 말만 되풀이하지.
파이드로스: 그렇군요. 소크라테스: 그러니 물음은 사람에게 해야 하네.
파이드로스: 그 말씀이 옳습니다.`;

test('실습 6-4: 5주차에 만든 내 파일에 구조를 더하고, 실습 6-5: 개요만으로 읽는다', async ({
  page,
}) => {
  // 5주차의 파일: 번호가 붙은 문단과 태그. 태그 하나는 두 사람의 말에 걸쳐 있다
  await button(page, /^새 문서 만들기/).click();
  await page
    .getByLabel('기준 텍스트 파일')
    .setInputFiles({ name: '기준텍스트.txt', mimeType: 'text/plain', buffer: Buffer.from(MINE) });
  await button(page, '주석 없이 문서 만들기').click();
  const tags = page.getByRole('dialog', { name: '태그 붙이기' });
  await drag(page, '그렇군요', '그러니 물음은');
  await expect(tags.getByRole('button', { name: '구조로 묶기' })).toHaveCount(0);
  await tags.getByRole('radio', { name: /seg/ }).check();
  await tags.getByLabel(/type의 값/).fill('주고받기');
  await tags.getByRole('button', { name: '태그 붙이기' }).click();
  await isValid(page);
  const dayOne = await save(page);

  await page.goto('./');
  await page
    .getByLabel('TEI 파일 열기')
    .setInputFiles({ name: dayOne.name, mimeType: 'text/xml', buffer: Buffer.from(dayOne.text) });
  await isValid(page);
  // 켜기 전에는 구조가 보이지 않는다
  await expect(page.getByRole('tab', { name: '구조' })).toHaveCount(0);
  await button(page, '더 보기').click();
  await page.getByRole('checkbox', { name: /구조 메뉴와 개요 보기/ }).check();
  await page.getByRole('dialog', { name: '더 보기' }).getByRole('button', { name: '닫기' }).click();
  await expect(page.getByRole('tab', { name: '구조' })).toHaveAttribute('aria-selected', 'true');

  const menu = menuOf(page);
  // 긴 발언: 두 줄을 한꺼번에 골라 발언 하나로
  await drag(page, '소크라테스: 글로', '되풀이하지.');
  await menu.getByRole('radio', { name: '대화' }).check();
  await button(page, '발언으로 묶기').click();
  await expect(rows(page)).toHaveText([/^발언 2소크라테스/]);

  // 한 줄에 두 사람의 말: 고른 부분만 나누고, 걸친 태그를 어떻게 할지 묻는다
  await drag(page, '파이드로스: ', '그렇군요.');
  await expect(menu.getByRole('radio', { name: '고른 부분만 따로 나누기' })).toBeChecked();
  await button(page, '발언으로 묶기').click();
  await expect(menu).toContainText('두 단위에 걸쳐 있습니다');
  await screenshot(page, '두_단위에_걸친_태그');
  await menu.getByRole('button', { name: /^두 단위에 하나씩/ }).click();
  await isValid(page);
  await drag(page, '소크라테스: 그러니', '해야 하네.');
  await button(page, '발언으로 묶기').click();
  // 화자 이름과 말에 다시 걸친다
  await menu.getByRole('button', { name: /^뒤 단위에만/ }).click();
  await expect(menu).toBeHidden();

  // 마지막 줄은 개요에서 골라 끌지 않고 묶는다
  await outlineOf(page)
    .getByRole('button', { name: /그 말씀이 옳습니다/ })
    .click();
  await button(page, '구조 메뉴 열기').click();
  await button(page, '발언으로 묶기').click();
  await expect(rows(page)).toHaveText([
    /^발언 2소크라테스/,
    /^발언 4파이드로스/,
    /^발언 4-1소크라테스/,
    /^발언 5파이드로스/,
  ]);
  // 화자를 고쳤다가 되돌린다
  await page.getByRole('region', { name: '고른 단위' }).getByLabel(/화자/).fill('파이드로스 님');
  await page.getByRole('region', { name: '고른 단위' }).getByLabel(/화자/).press('Enter');
  await expect(rows(page).last()).toContainText('파이드로스 님');
  await button(page, '되돌리기').click();
  await expect(rows(page).last()).not.toContainText('님');

  await isValid(page);
  const done = await save(page);
  expect(xmllintErrors([dayOne.text, done.text])).toEqual([0, 0]);
  expect(done.text.match(/<sp /g)).toHaveLength(4);
  expect(done.text.match(/<seg type="주고받기">/g)).toHaveLength(2);
  // 손대지 않은 첫 줄은 그대로다
  const untouched = '<p xml:id="p1" n="1">파이드로스와 소크라테스가 강가에 앉았다.</p>';
  expect(dayOne.text).toContain(untouched);
  expect(done.text).toContain(untouched);

  // 저장한 파일을 다시 열어도 같다. 태그를 누르면 태그 칸으로 간다
  await page.goto('./');
  await page
    .getByLabel('TEI 파일 열기')
    .setInputFiles({ name: done.name, mimeType: 'text/xml', buffer: Buffer.from(done.text) });
  await clickTag(page, '그러니 물음은');
  await expect(page.getByRole('region', { name: '고른 태그' })).toBeVisible();
  await page.getByRole('tab', { name: '구조' }).click();

  // 6-5: 본문을 가리고 나무만 본다
  await button(page, '본문 가리고 개요만 보기').click();
  await expect(page.locator('.reader')).toHaveCount(0);
  await expect(rows(page)).toHaveText([
    '발언 2소크라테스',
    '발언 4파이드로스',
    '발언 4-1소크라테스',
    '발언 5파이드로스',
  ]);
  await expect(page.locator('.outline-page')).not.toContainText('강가에');
  await screenshot(page, '개요만_보기');
  await button(page, '본문 다시 보기').click();
  await expect(page.locator('.reader')).toBeVisible();
  expect((await save(page)).text).toBe(done.text);
});

test('논문, 주석, 어록의 견본도 단위 세 개 이상으로 나눈다', async ({ page }) => {
  const menu = menuOf(page);
  const files: string[] = [];
  const next = async (name: string) => {
    files.push((await save(page)).text);
    await button(page, '처음으로').click();
    await button(page, name).click();
  };

  await button(page, '견본 나').click();
  await drag(page, '2. 기억과', '앎의 관계');
  await menu.getByRole('radio', { name: '논문' }).check();
  await expect(menu.getByRole('radio', { name: /절의 제목/ })).toBeChecked();
  await button(page, '제목으로 삼기').click();
  await drag(page, '1) 이 구분에', '참조.');
  await menu.getByRole('radio', { name: /각주/ }).check();
  await expect(menu.getByRole('radio', { name: /기억이다\.1\)” 뒤/ })).toBeChecked();
  await screenshot(page, '구조메뉴_각주');
  await button(page, '각주로 옮기기').click();
  await isValid(page);
  await expect(rows(page)).toHaveText([/^절 2/]);
  await expect(outlineOf(page).getByText('각주')).toBeVisible();

  await next('견본 다');
  await drag(page, '【본문】 배우고', '일어난다.');
  await menu.getByRole('radio', { name: '주석' }).check();
  await expect(menu.getByLabel('1째 줄')).toHaveValue('quote');
  await expect(menu.getByLabel('2째 줄')).toHaveValue('p');
  await button(page, '주석 한 단위로 묶기').click();
  // 한 단위만 묶어도 유효하다. 남은 줄은 "아직 나누지 않은 대목"에 있다
  await isValid(page);
  await expect(outlineOf(page)).toContainText('아직 나누지 않은 대목');
  await drag(page, '【본문】 벗이', '드러나는 것이다.');
  await button(page, '주석 한 단위로 묶기').click();
  await isValid(page);
  await expect(outlineOf(page)).not.toContainText('아직 나누지 않은 대목');

  await next('견본 라');
  await drag(page, '적는 것은', '똑같이 중요하다.');
  await menu.getByRole('radio', { name: '어록·잠언' }).check();
  await expect(menu.getByRole('radio', { name: '한 줄이 조목 하나' })).toBeChecked();
  await button(page, '조목으로 묶기').click();
  await isValid(page);
  await expect(rows(page)).toHaveText([1, 2, 3, 4].map((n) => new RegExp(`^조목 ${n}`)));
  files.push((await save(page)).text);
  expect(xmllintErrors(files)).toEqual([0, 0, 0]);
  expect(files[2]!.match(/<div [^>]*type="조목"/g)).toHaveLength(4);

  // 할 수 없는 일은 까닭을 말하고, 끄면 구조 칸이 물러난다
  await drag(page, '적는 것은', '고르는 것이다.');
  await expect(menu).toContainText('이미 그렇게 되어 있습니다');
  await menu.getByRole('button', { name: '닫기' }).click();
  await button(page, '더 보기').click();
  await page.getByRole('checkbox', { name: /구조 메뉴와 개요 보기/ }).uncheck();
  await page.getByRole('dialog', { name: '더 보기' }).getByRole('button', { name: '닫기' }).click();
  await expect(page.getByRole('tab', { name: '구조' })).toHaveCount(0);
});
