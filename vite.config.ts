import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { contentSecurityPolicy, licences, offlineList } from './build/plugins.ts';

const root = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  // 어느 주소 아래에 놓아도 열리도록 모든 주소를 상대 주소로 쓴다.
  base: './',
  plugins: [react(), contentSecurityPolicy(), licences(root), offlineList(root)],
  // 검증기의 스키마 묶음은 하나로도 크다. 따로 불러오므로 경고를 끈다.
  build: { chunkSizeWarningLimit: 2000 },
});
