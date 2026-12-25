import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;
/** 배포될 때처럼 하위 주소에 놓고 검사한다. */
const BASE = '/oxide-for-students/';
const channel = process.env.PW_CHANNEL;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  // 검증기를 여러 창에서 처음 띄우면 바쁜 컴퓨터에서는 오래 걸린다.
  timeout: 60_000,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    ...devices['Desktop Chrome'],
    ...(channel ? { channel } : {}),
    baseURL: `http://localhost:${PORT}${BASE}`,
    locale: 'ko-KR',
    actionTimeout: 8_000,
    trace: 'retain-on-failure',
  },
  webServer: {
    // 먼저 npm run build로 만든 dist를 그대로 띄운다.
    command: `npx vite preview --base ${BASE} --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}${BASE}`,
    reuseExistingServer: false,
  },
});
