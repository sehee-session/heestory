import { vanillaExtractPlugin } from '@vanilla-extract/vite-plugin';
import { defineConfig } from 'vitest/config';

// vite.config.ts의 cloudflare / reactRouter 플러그인은 테스트 환경에서 쓰지 않으므로 별도 설정을 둔다.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [vanillaExtractPlugin()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./src/shared/config/vitest-setup.ts'],
    restoreMocks: true,
  },
});
