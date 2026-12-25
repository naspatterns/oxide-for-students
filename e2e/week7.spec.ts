/** 7주차 실습 7-2, 7-3, 7-4를 학생이 하는 순서대로 밟는다. */
import { readFileSync } from 'node:fs';
import type { Locator, Page } from '@playwright/test';
import { decodeText } from '../src/core/base/decode.ts';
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
  test,
  withoutPickers,
} from './helpers.ts';

test.beforeEach(async ({ page }) => {
  await withoutPickers(page);
  await page.goto('./');
});

const menuOf = (page: Page) => page.getByRole('dialog', { name: '태그 붙이기' });
const panelOf = (page: Page) => page.locator('.side');
/** 단추를 눌러 내려받은 파일. */
async function downloaded(page: Page, by: Locator): Promise<{ name: string; bytes: Buffer }> {
  const [d] = await Promise.all([page.waitForEvent('download'), by.click()]);
  return { name: d.suggestedFilename(), bytes: readFileSync(await d.path()) };
}
const upload = (f: { name: string; bytes: Buffer }) => ({
  name: f.name,
  mimeType: 'application/octet-stream',
  buffer: f.bytes,
});
const openStart = (page: Page) => page.getByText('스키마 표와 동료 검토').click();
const row = (page: Page, i: number) => page.getByRole('listitem', { name: `범주 ${i}` });

interface Fields {
  범주: string;
  요소: string;
  종류?: string;
  type?: string;
  subtype?: string;
  정의: string;
  예?: string;
}
async function fillRow(page: Page, i: number, f: Fields): Promise<void> {
  const r = row(page, i);
  await r.getByLabel('범주', { exact: true }).fill(f.범주);
  await r.getByLabel('요소').selectOption(f.요소);
  if (f.종류) await r.getByLabel('속성의 종류').selectOption(f.종류);
  if (f.type) await r.getByLabel('type의 값').fill(f.type);
  if (f.subtype) await r.getByLabel(/세부 분류/).fill(f.subtype);
  await r.getByLabel('정의').fill(f.정의);
  if (f.예) await r.getByLabel('예', { exact: true }).fill(f.예);
}
/** 메뉴에서 범주를 골라 붙인다. */
async function mark(
  page: Page,
  words: string,
  category: string,
  more: { subtype?: string; cert?: string; memo?: string } = {},
): Promise<void> {
  await drag(page, words);
  const menu = menuOf(page);
  await menu.getByRole('radio', { name: category, exact: true }).check();
  if (more.subtype) await menu.getByRole('radio', { name: more.subtype, exact: true }).check();
  if (more.cert) await menu.getByRole('radio', { name: more.cert, exact: true }).check();
  if (more.memo) await menu.getByLabel(/메모/).last().fill(more.memo);
  await menu.getByRole('button', { name: /붙이기$/ }).click();
  await expect(menu).toBeHidden();
}

test('실습 7-2: 스키마 표를 적으면 그 범주가 태깅 메뉴가 된다', async ({ page }) => {
  // ① 시연: 강의 해설 (2)의 예를 적고 저장한다
  await openStart(page);
  await button(page, '스키마 표 적기').click();
  await button(page, /^빈 표에서 시작하기/).click();
  await expect(row(page, 1)).toContainText('범주의 이름을 적으면 메뉴에 나타납니다');
  await fillRow(page, 1, {
    범주: '발언의 종류',
    요소: 'sp',
    type: '질문 / 답변 / 진술',
    정의: '한 화자의 발언이 상대에게 답을 요구하는지, 요구에 응하는지, 어느 쪽도 아닌지',
    예: '1번 발언: 질문',
  });
  await button(page, '범주 더하기').click();
  await fillRow(page, 2, {
    범주: '겨냥',
    요소: 'sp',
    종류: '다른 단위를 가리킴',
    정의: '이 발언이 직접 받고 있는 앞선 발언의 번호',
    예: '2번 발언 → 1번',
  });
  await button(page, '범주 더하기').click();
  await fillRow(page, 3, {
    범주: '받는 방식',
    요소: 'seg',
    type: '받는방식',
    subtype: '되물음, 반례, 일반화, 요약',
    정의: '질문이 앞선 답변의 어느 부분을 어떻게 받는지를 보여주는 구절',
    예: '"네가 말한 \'좋음\'이란": 되물음',
  });
  await row(page, 3).getByLabel('범주', { exact: true }).focus();
  await expect(row(page, 1)).toContainText('<sp ana="#질문">');
  await expect(row(page, 3)).toContainText('<seg type="받는방식" subtype="되물음">');
  await expect(page.getByText('메뉴에 나타날 범주 3개')).toBeVisible();
  await screenshot(page, '화면_7-1_스키마표', 1080);
  const csv = await downloaded(page, button(page, '저장'));
  expect(csv.name).toBe('스키마표.csv');
  // 교안의 견본 표와 한 글자도 다르지 않고, 엑셀이 알아보는 BOM이 있다
  expect(csv.bytes.equals(readFileSync(path('스키마표_견본.csv')))).toBe(true);
  expect([...csv.bytes.subarray(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
  await expect(page.locator('.toast')).toContainText('04_규칙서 폴더로 옮겨 두세요');

  // 태깅 화면으로: 메뉴에 방금 적은 범주만 나타난다
  await button(page, '← 처음으로').click();
  await page.getByLabel('TEI 파일 열기').setInputFiles(path('연습_대화.xml'));
  await isValid(page);
  await button(page, '닫기').click();
  await drag(page, '어제 본 것을');
  const menu = menuOf(page);
  await expect(menu.getByRole('radiogroup', { name: '나의 범주' }).getByRole('radio')).toHaveCount(
    6,
  );
  for (const name of ['받는 방식', '질문', '답변', '진술', '겨냥', '메모만 붙이기'])
    await expect(menu.getByRole('radio', { name, exact: true })).toBeVisible();
  await expect(menu).not.toContainText('전문 용어');
  await menu.getByRole('radio', { name: '받는 방식' }).check();
  await expect(menu.getByRole('radio', { name: '되물음' })).toBeVisible();
  await screenshot(page, '화면_7-2_태깅메뉴');
  await button(page, '닫기').first().click();

  // ③ 저장한 파일을 다시 열어도 같은 표다
  await button(page, '스키마 표').click();
  await page.getByLabel('스키마 표나 대응표 열기').setInputFiles(upload(csv));
  await expect(row(page, 3).getByLabel(/세부 분류/)).toHaveValue('되물음 / 반례 / 일반화 / 요약');
});

test('실습 7-2: 5주차의 대응표에서 시작해 필요 없는 범주를 뺀다', async ({ page }) => {
  await openStart(page);
  await button(page, '스키마 표 적기').click();
  await page.getByLabel('대응표에서 시작하기').setInputFiles({
    name: '대응표.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(
      '\uFEFF색,요소,type,뜻,이유\r\n노랑,seg,주장,글쓴이의 주장,\r\n분홍,term,,모르는 말,\r\n초록,(옮기지 않음),,좋은 문장,\r\n',
    ),
  });
  await expect(page.locator('.category-row')).toHaveCount(2);
  await expect(row(page, 1).getByLabel('정의')).toHaveValue('글쓴이의 주장');
  await row(page, 2).getByRole('button', { name: '빼기' }).click();
  await expect(page.locator('.category-row')).toHaveCount(1);
  await button(page, '되돌리기').click();
  await expect(page.locator('.category-row')).toHaveCount(2);
});

test('실습 7-3: 시범 인코딩 다섯 건과 결정의 기록 세 건, 표를 고친 뒤의 정리', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());
  await openStart(page);
  await button(page, '견본 대화로 연습하기').click();
  await isValid(page);
  const start = (await save(page)).text;

  // ① 규칙서 1판: 양식에 범주의 정의가 옮겨져 있다. 내 편집기로 적어 다시 연다
  await page.getByRole('tab', { name: '규칙서' }).click();
  const form = await downloaded(page, button(page, '규칙서의 양식 만들기'));
  expect(form.name).toBe('규칙서_1판.md');
  const written = form.bytes
    .toString()
    .replace('- 표시하는 경우: ', '- 표시하는 경우: 물음표로 끝나는 발언');
  await page
    .getByLabel('규칙서 파일')
    .setInputFiles({ name: form.name, mimeType: 'text/markdown', buffer: Buffer.from(written) });
  await expect(panelOf(page)).toContainText('물음표로 끝나는 발언');

  // ② 표시 다섯 건. 발언의 종류, 겨냥(눌러서 고름), 받는 방식
  await mark(page, '너는 무엇을', '질문');
  await isValid(page);
  await mark(page, '제가 직접', '답변');
  // 겨냥: 메뉴가 물러나고, 본문에서 발언을 누르면 돌아온다
  await drag(page, '제가 직접');
  const menu = menuOf(page);
  await menu.getByRole('radio', { name: '겨냥' }).check();
  await expect(menu.getByRole('button', { name: '이 단위에 붙이기' })).toBeDisabled();
  await menu.getByRole('button', { name: '본문에서 눌러 고르기' }).click();
  await expect(menu).toBeHidden();
  await expect(page.locator('.aim-bar')).toContainText('가리킬 단위를 본문에서 누르세요');
  await page.locator('.group').first().locator('.unit-text').last().click();
  await expect(menu).toContainText('→ 발언 1 스승');
  await menu.getByRole('button', { name: '이 단위에 붙이기' }).click();
  await expect(page.locator('.group').nth(1)).toContainText('→ 발언 1 스승');
  await mark(page, '어제 본 것을', '받는 방식', { subtype: '되물음', cert: '낮음' });
  await mark(page, '본 것이냐', '받는 방식', { subtype: '일반화', memo: '둘로 나누어 묻는다' });
  await isValid(page);
  await expect(page.locator('.reader')).toContainText('질문');

  // 망설인 곳마다 결정의 기록 한 줄을 복사한다
  const lines: string[] = [];
  const decide = async (reason: string) => {
    await page.getByText('망설였다면: 결정의 기록').click();
    await page.getByLabel('이렇게 정한 이유').fill(reason);
    await button(page, '규칙서에 붙일 한 줄 복사').click();
    await expect(page.locator('.toast')).toContainText('결정의 기록');
    lines.push(await clipboard());
  };
  await clickTag(page, '어제 본 것을');
  await decide('앞말을 되돌려 묻는지, 새로 묻는지 망설였다');
  await clickTag(page, '본 것이냐');
  await decide('본 것과 기억한 것을 모두 아우른다');
  await page.locator('.group-name').nth(1).click();
  await decide('바로 앞의 물음에 답한다');
  expect(lines[0]).toMatch(
    /^\| 발언 3 스승 \| “어제 본 것을” \| 받는 방식·되물음, 확신 낮음 \| 앞말을 .*망설였다 \| \d{4}-\d\d-\d\d \|\n$/,
  );
  expect(lines[2]).toContain('발언의 종류: 답변, 겨냥 → 발언 1 스승');

  // ③ 훑어보기: 쓰지 않은 범주가 보인다. 표를 고치고, 이름이 바뀐 표시를 한꺼번에 옮긴다
  await button(page, '← 나의 범주 모두 보기').click();
  await expect(panelOf(page)).toContainText('나의 범주로 표시한 곳 5건');
  await expect(panelOf(page)).toContainText('아직 쓰지 않은 범주: 진술');
  await button(page, '스키마 표').click();
  await row(page, 3)
    .getByLabel(/세부 분류/)
    .fill('되묻기 / 반례 / 일반화 / 요약');
  await row(page, 1).getByLabel('type의 값').fill('질문 / 답변');
  await row(page, 1).getByLabel('범주', { exact: true }).focus();
  await button(page, '← 태깅 화면으로').click();
  await isValid(page);
  await page.getByRole('button', { name: '스키마 표에 없는 이름 1가지' }).click();
  const strays = page.getByRole('region', { name: '스키마 표에 없는 이름' });
  await expect(strays).toContainText('문서는 그대로 유효합니다');
  await expect(strays.getByRole('combobox')).toHaveValue(/되묻기$/);
  await strays.getByRole('button', { name: '모두 옮기기' }).click();
  await expect(strays).toHaveCount(0);
  await isValid(page);

  // 최소 완성본: 다섯 건의 표시, 유효한 TEI, 바뀐 줄은 표시한 줄뿐
  const done = (await save(page)).text;
  expect(xmllintErrors([start, done])).toEqual([0, 0]);
  expect(done).toContain('<sp xml:id="sp2" n="2" ana="#답변" who="#제자" corresp="#sp1">');
  expect(done).toContain('type="받는방식" subtype="되묻기" cert="low">어제 본 것을</seg>');
  expect(done).toContain('<taxonomy xml:id="스키마표">');
  expect(changedLines(start, done).removed).toBe(4);
});

test('표에서 뺀 범주는 옮기거나 그대로 둘 수 있고, 꺼 두면 처음의 메뉴로 돌아간다', async ({
  page,
}) => {
  await openStart(page);
  await button(page, '견본 대화로 연습하기').click();
  await mark(page, '어제 본 것을', '받는 방식', { subtype: '반례' });
  await button(page, '스키마 표').click();
  await row(page, 3).getByRole('button', { name: '빼기' }).click();
  const strays = page.getByRole('region', { name: '스키마 표에 없는 이름' });
  await expect(strays).toContainText('옮길 수 있는 범주가 표에 없습니다');
  await button(page, '범주 더하기').click();
  await fillRow(page, 3, { 범주: '반론', 요소: 'seg', 정의: '앞말에 맞서는 구절' });
  await strays.getByRole('combobox').selectOption({ label: '반론' });
  await strays.getByRole('button', { name: '그대로 두기' }).click();
  await expect(strays).toContainText('그대로 두기로 한 이름 1가지');
  await button(page, '← 태깅 화면으로').click();
  await isValid(page);
  await expect(page.locator('.stray-note')).toHaveCount(0);
  // 다시 연 브라우저에서도 표와 결정이 남아 있다
  await save(page);
  await page.reload();
  await openStart(page);
  await button(page, '스키마 표 적기').click();
  await expect(page.locator('.category-row')).toHaveCount(3);
  await button(page, '← 처음으로').click();
  await page.getByLabel('TEI 파일 열기').setInputFiles(path('연습_대화.xml'));
  await button(page, '더 보기').click();
  await page.getByRole('checkbox', { name: /스키마 표와 규칙서/ }).uncheck();
  await page.getByRole('dialog').getByRole('button', { name: '닫기' }).click();
  await expect(button(page, '스키마 표')).toHaveCount(0);
  await drag(page, '어제 본 것을');
  await expect(menuOf(page).getByRole('radio', { name: /전문 용어/ })).toBeVisible();
});

test('실습 7-4: 짝이 나의 규칙서로 인코딩하고, 두 사람의 표시를 견준다', async ({
  page,
  browser,
  baseURL,
}) => {
  // 두 학생: 각자의 브라우저, 오가는 것은 파일뿐
  const context = await browser.newContext({ baseURL: baseURL!, locale: 'ko-KR' });
  const other = await context.newPage();
  const problems: string[] = [];
  other.on('pageerror', (e) => problems.push(e.message));
  other.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
  await withoutPickers(other);
  await other.goto('./');

  await openStart(page);
  await button(page, '견본 대화로 연습하기').click();
  await page.getByRole('tab', { name: '규칙서' }).click();
  await page.getByLabel('규칙서 파일').setInputFiles({
    name: '규칙서_1판.md',
    mimeType: 'text/markdown',
    buffer: Buffer.from('# 규칙서 1판\n\n## 범주별 기준\n\n- 되물음: 앞말을 되돌려 묻는 구절\n'),
  });
  await mark(page, '어제 본 것을', '질문');
  await mark(page, '어제 본 것을', '받는 방식', { subtype: '되물음', memo: '나만의 메모' });
  await mark(page, '하겠느냐', '받는 방식', { subtype: '반례' });
  await isValid(page);

  // ① 0–3분: 단위 하나를 골라 꾸러미를 만든다
  await button(page, '동료 검토').click();
  const dialog = page.getByRole('dialog', { name: '동료 검토' });
  await expect(dialog.getByLabel('검토받을 단위').locator('option:checked')).toContainText(
    '발언 3 스승',
  );
  await dialog.getByLabel(/별명/).fill('가람');
  await expect(dialog).toContainText('✓ 규칙서 (규칙서_1판.md)');
  const request = await downloaded(
    page,
    dialog.getByRole('button', { name: '검토 꾸러미 만들기' }),
  );
  expect(request.name).toBe('검토꾸러미_견본가_발언3스승_가람.json');
  const packed = page.getByRole('list', { name: '꾸러미에 담은 것' });
  await expect(packed).toContainText('✓ 발언 3 스승');
  await expect(packed).toContainText('✓ 스키마 표 (범주 3개)');
  await expect(packed).toContainText('✓ 규칙서 (규칙서_1판.md)');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  const text = request.bytes.toString();
  for (const secret of ['나만의 메모', '<seg', 'ana=', 'annotations'])
    expect(text).not.toContain(secret);
  expect(xmllintErrors([(JSON.parse(text) as { tei: string }).tei])).toEqual([0]);

  // ② 3–13분: 짝이 연다. 나의 표시는 보이지 않고, 메뉴와 규칙서는 나의 것이다
  await other.getByLabel('TEI 파일 열기').setInputFiles(upload(request));
  await expect(other.locator('.doc-name')).toContainText('가람의 부탁: 발언 3 스승');
  await expect(other.locator('.reader .tag, .reader .chip, .reader .memo')).toHaveCount(0);
  await expect(other.locator('.review-guide')).toContainText(
    '규칙서(규칙서_1판.md)가 함께 왔습니다',
  );
  await expect(panelOf(other)).toContainText('앞말을 되돌려 묻는 구절');
  await mark(other, '어제 본 것을', '질문');
  await mark(other, '어제 본 것을', '받는 방식', { subtype: '되물음' });
  await mark(other, '알고 있다고 하겠느냐', '받는 방식', { subtype: '반례' });
  await mark(other, '오늘도', '받는 방식', { subtype: '요약', cert: '낮음' });
  // 앞뒤 맥락은 읽기만 한다
  await other.locator('.context').nth(1).locator('.unit-text').last().dblclick();
  await expect(menuOf(other)).toBeHidden();
  await expect(other.locator('.status-line')).toContainText('표시 4건');
  // 창이 닫혀도 이어서 할 수 있다
  await other.waitForTimeout(500);
  await other.goto('./');
  await openStart(other);
  await button(other, '하던 검토 이어서 하기').click();
  await expect(other.locator('.status-line')).toContainText('표시 4건');
  await other.getByLabel('내 이름이나 별명').fill('나래');
  const response = await downloaded(other, button(other, '검토 결과 내보내기'));
  expect(response.name).toBe('검토결과_견본가_발언3스승_나래.json');

  // ③ 13–20분: 결과를 끌어다 놓으면 일치한 수가 먼저 나온다
  const data = await page.evaluateHandle(
    ([name, body]) => {
      const t = new DataTransfer();
      t.items.add(new File([body!], name!, { type: 'application/json' }));
      return t;
    },
    [response.name, response.bytes.toString()],
  );
  await page.dispatchEvent('.reader', 'drop', { dataTransfer: data });
  await expect(page.getByRole('heading', { level: 1 })).toContainText('발언 3 스승');
  await expect(page.locator('.agreed')).toHaveText('일치한 구절 2곳');
  await expect(page.locator('.compare')).toContainText('거의 일치 1곳, 다르게 본 곳 1곳');
  await expect(page.getByRole('region', { name: '나의 표시' })).toContainText('3건');
  const near = page.getByRole('region', { name: '거의 일치' });
  await expect(near).toContainText('같은 범주, 시작이나 끝이 다름');
  await near.getByRole('button').click();
  await expect(page.locator('.two-readers .tag.selected')).toHaveCount(2);
  await expect(page.getByRole('region', { name: '다르게 본 곳' })).toContainText('짝만 표시함');
  await screenshot(page, '화면_7-3_동료검토', 1080);

  // 활동지 7-2의 다섯 항목
  await page.getByLabel('규칙서의 어느 대목이 모호하였는가').fill('구간의 범위');
  await page.getByLabel('규칙서에 더하거나 고친 문장').fill('낱말이 아니라 구절 전체에 표시한다.');
  const sheet = (await downloaded(page, button(page, '파일로 내려받기'))).bytes.toString();
  expect(sheet).toContain('| 짝이 인코딩한 문단의 번호 | 발언 3 스승 |');
  expect(sheet).toContain('| 짝과 나의 표시가 일치한 구절의 수 | 2 |');
  expect(sheet).toMatch(/1\) .*시작이나 끝이 다름.*<br>2\)|1\) 짝만 표시함.*<br>2\)/);
  expect(sheet).toContain('| 규칙서에 더하거나 고친 문장 | 낱말이 아니라 구절 전체에 표시한다. |');

  // 나의 문서는 그대로다
  await button(page, '← 나의 문서로').click();
  await isValid(page);
  await expect(page.locator('.reader .tag')).toHaveCount(2);
  expect(problems).toEqual([]);
  await context.close();
});

test('규칙서를 열지 않았으면 함께 담을지 묻고, 두 답이 모두 된다', async ({ page }) => {
  await openStart(page);
  await button(page, '견본 대화로 연습하기').click();
  await mark(page, '어제 본 것을', '받는 방식');
  const review = page.getByRole('dialog', { name: '동료 검토' });
  const ask = page.getByRole('dialog', { name: '규칙서도 함께 담을까요?' });
  const done = page.getByRole('dialog', { name: '검토 꾸러미를 만들었습니다' });
  const guideOf = (f: { bytes: Buffer }) =>
    (JSON.parse(f.bytes.toString()) as { guide?: { name: string; text: string } }).guide;

  // Esc는 물음만 거두고, 파일 고르는 창을 그냥 닫아도 물음은 남는다
  await button(page, '동료 검토').click();
  await button(page, '검토 꾸러미 만들기').click();
  await expect(ask).toContainText('규칙서가 아직 담기지 않았어요');
  await page
    .getByLabel('함께 담을 규칙서')
    .evaluate((el) => el.dispatchEvent(new Event('cancel', { bubbles: true })));
  await expect(ask).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(ask).toHaveCount(0);
  await expect(review).toBeVisible();

  // 없이 만든다. 자판만으로도 된다
  await button(page, '검토 꾸러미 만들기').press('Enter');
  await expect(ask).toBeVisible();
  const [d] = await Promise.all([
    page.waitForEvent('download'),
    button(page, '규칙서 없이 만들기').press('Enter'),
  ]);
  const without = { name: d.suggestedFilename(), bytes: readFileSync(await d.path()) };
  expect(guideOf(without)).toBeUndefined();
  await expect(done).toContainText('규칙서 없음');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);

  // 열어서 함께 담는다
  await button(page, '동료 검토').click();
  await button(page, '검토 꾸러미 만들기').click();
  const [picker] = await Promise.all([
    page.waitForEvent('filechooser'),
    button(page, '규칙서 열어서 함께 담기').click(),
  ]);
  const [w] = await Promise.all([
    page.waitForEvent('download'),
    picker.setFiles({
      name: '규칙서_1판.md',
      mimeType: 'text/markdown',
      buffer: Buffer.from('# 규칙서 1판\n\n나의 기준'),
    }),
  ]);
  const withBook = { name: w.suggestedFilename(), bytes: readFileSync(await w.path()) };
  expect(guideOf(withBook)).toEqual({ name: '규칙서_1판.md', text: '# 규칙서 1판\n\n나의 기준' });
  await expect(done).toContainText('✓ 규칙서 (규칙서_1판.md)');
  await button(page, '닫기').click();

  // 짝의 화면은 규칙서가 왔는지 말해 준다
  await button(page, '동료 검토').click();
  await page.getByLabel('검토 꾸러미 열기').setInputFiles(upload(without));
  await expect(page.locator('.review-guide')).toContainText('이 꾸러미에는 규칙서가 없습니다');
  await expect(page.getByText('규칙서 없이 왔습니다')).toBeInViewport();
  await expect(page.getByRole('tab', { name: '짝의 범주' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await button(page, '나의 문서로').click();
  await button(page, '동료 검토').click();
  await page.getByLabel('검토 꾸러미 열기').setInputFiles(upload(withBook));
  await expect(page.locator('.review-guide')).toContainText(
    '규칙서(규칙서_1판.md)가 함께 왔습니다',
  );
  await expect(panelOf(page)).toContainText('나의 기준');
});

test('짝의 결과를 새로 연 브라우저에서 받아도, 문서를 열면 견주기가 시작된다', async ({ page }) => {
  await openStart(page);
  await button(page, '견본 대화로 연습하기').click();
  await mark(page, '어제 본 것을', '받는 방식');
  const mine = await save(page);
  await button(page, '동료 검토').click();
  await button(page, '검토 꾸러미 만들기').click();
  const request = await downloaded(page, button(page, '규칙서 없이 만들기'));
  await button(page, '닫기').click();
  await button(page, '동료 검토').click();
  await page.getByLabel('검토 꾸러미 열기').setInputFiles(upload(request));
  await expect(page.locator('.doc-name')).toContainText('짝의 부탁');
  await mark(page, '어제 본 것을', '받는 방식');
  const response = await downloaded(page, button(page, '검토 결과 내보내기'));

  await page.evaluate(() => localStorage.clear());
  await page.goto('./');
  await page.getByLabel('TEI 파일 열기').setInputFiles(upload(response));
  await expect(page.locator('.toast')).toContainText('검토를 부탁한 문서(견본 가)를 열면');
  await page
    .getByLabel('TEI 파일 열기')
    .setInputFiles({ name: mine.name, mimeType: 'text/xml', buffer: Buffer.from(mine.text) });
  await expect(page.locator('.agreed')).toHaveText('일치한 구절 1곳');

  // 엉뚱한 파일과 깨진 파일은 까닭을 말하고, 화면은 그대로다
  await button(page, '← 나의 문서로').click();
  await button(page, '동료 검토').click();
  await page.getByLabel('검토 결과 가져오기').setInputFiles({
    name: '깨짐.json',
    mimeType: 'application/json',
    buffer: response.bytes.subarray(0, 300),
  });
  await expect(page.locator('.toast')).toContainText('짝에게 파일을 다시 보내');
});

test('프로젝트 폴더: 04_규칙서의 표와 규칙서를 함께 열고 제자리에 저장한다', async ({
  browser,
  baseURL,
}) => {
  const page = await (await browser.newContext({ baseURL: baseURL!, locale: 'ko-KR' })).newPage();
  await page.addInitScript(
    (files) => {
      Object.assign(window, {
        showDirectoryPicker: async () => {
          const top = await navigator.storage.getDirectory();
          const project = await top.getDirectoryHandle('내프로젝트', { create: true });
          for (const [folder, name, body] of files) {
            const dir = await project.getDirectoryHandle(folder!, { create: true });
            const w = await (await dir.getFileHandle(name!, { create: true })).createWritable();
            await w.write(body!);
            await w.close();
          }
          return project;
        },
      });
    },
    [
      ['03_인코딩', '대화.xml', file('연습_대화.xml')],
      ['04_규칙서', '스키마표.csv', file('스키마표_견본.csv')],
      ['04_규칙서', '규칙서_1판.md', '# 규칙서 1판\n옛 판'],
      ['04_규칙서', '규칙서_2판.md', '# 규칙서 2판\n새 판의 기준'],
    ],
  );
  const stored = () =>
    page.evaluate(async () => {
      const top = await navigator.storage.getDirectory();
      const dir = await (
        await top.getDirectoryHandle('내프로젝트')
      ).getDirectoryHandle('04_규칙서');
      return [
        ...new Uint8Array(
          await (await (await dir.getFileHandle('스키마표.csv')).getFile()).arrayBuffer(),
        ),
      ];
    });
  await page.goto('./');
  await button(page, /^프로젝트 폴더 열기/).click();
  await button(page, '대화.xml').click();
  await isValid(page);
  await page.getByRole('tab', { name: '규칙서' }).click();
  await expect(panelOf(page)).toContainText('새 판의 기준');
  await button(page, '스키마 표').click();
  await expect(page.locator('.category-row')).toHaveCount(3);
  await row(page, 1).getByLabel('type의 값').fill('질문 / 답변');
  await page.keyboard.press('ControlOrMeta+s');
  await expect(page.locator('.toast')).toContainText('스키마표.csv에 저장했습니다');
  const { text } = decodeText(new Uint8Array(await stored()));
  expect(text).toContain('질문 / 답변,');
  expect(text).not.toContain('진술,,');

  // 규칙서를 폴더를 연 뒤에 만들었어도, 꾸러미를 만들 때 가장 뒤의 판을 찾아 권한다
  const rules = (remove: boolean) =>
    page.evaluate(async (remove) => {
      const top = await navigator.storage.getDirectory();
      const project = await top.getDirectoryHandle('내프로젝트');
      const dir = await project.getDirectoryHandle('04_규칙서');
      for (const n of [1, 2, 10]) {
        const name = `규칙서_${n}판.md`;
        if (remove) await dir.removeEntry(name).catch(() => undefined);
        else {
          const w = await (await dir.getFileHandle(name, { create: true })).createWritable();
          await w.write(`# 규칙서 ${n}판`);
          await w.close();
        }
      }
    }, remove);
  await rules(true);
  await page.evaluate(() => localStorage.clear());
  await page.goto('./');
  await page.evaluate(() => {
    const top = navigator.storage.getDirectory();
    Object.assign(window, {
      showDirectoryPicker: async () => (await top).getDirectoryHandle('내프로젝트'),
    });
  });
  await button(page, /^프로젝트 폴더 열기/).click();
  await button(page, '대화.xml').click();
  await rules(false);
  await button(page, '더 보기').click();
  await page.getByLabel(/동료 검토/).check();
  await page.keyboard.press('Escape');
  await button(page, '동료 검토').click();
  await button(page, '검토 꾸러미 만들기').click();
  const made = await downloaded(page, button(page, '규칙서_10판.md 함께 담기'));
  expect((JSON.parse(made.bytes.toString()) as { guide: unknown }).guide).toEqual({
    name: '규칙서_10판.md',
    text: '# 규칙서 10판',
  });
  await page.context().close();
});
