/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';

// 로컬 AI 연동(모드 C): 사이트를 내 PC에서 `npm run dev` 또는 `npm run preview`로 실행하면
// /local-llm 경로가 LiteRT-LM 로컬 서버(127.0.0.1:9379)로 프록시됩니다.
// 브라우저 입장에서는 같은 출처(same-origin) 요청이 되므로 CORS 문제가 생기지 않습니다.
// 대상 주소는 loopback(127.0.0.1)으로 고정되어 있습니다.
const localLlmTarget = process.env.LOCAL_LLM_TARGET ?? 'http://127.0.0.1:9379';
const proxy = {
  '/local-llm': {
    target: localLlmTarget,
    changeOrigin: true,
    rewrite: (p: string) => p.replace(/^\/local-llm/, ''),
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: { host: '127.0.0.1', proxy },
  preview: { host: '127.0.0.1', proxy },
  build: {
    rolldownOptions: {
      output: {
        advancedChunks: {
          groups: [
            { name: 'charts', test: /node_modules[\\/](recharts|d3-|victory-vendor|es-toolkit|immer|@reduxjs|react-redux|reselect|decimal\.js)/ },
            { name: 'markdown', test: /node_modules[\\/](react-markdown|remark-|mdast-|micromark|unified|hast-|unist-|vfile|property-information|space-separated|comma-separated|decode-named|character-|devlop|bail|trough|is-plain-obj|zwitch|html-url|estree|ccount|longest-streak|markdown-table|trim-lines|style-to)/ },
            { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler|cookie|set-cookie-parser)[\\/]/ },
          ],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
