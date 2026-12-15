import { vanillaExtractPlugin } from '@vanilla-extract/vite-plugin';
import { defineConfig } from 'vitest/config';

// vite.config.ts의 cloudflare / reactRouter 플러그인은 테스트 환경에서 쓰지 않으므로 별도 설정을 둔다.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [vanillaExtractPlugin()],
  test: {
    environment: 'jsdom',
    // 기본 pool(forks)은 테스트 파일마다 jsdom을 새로 만들어 전체 시간의 40% 가까이를 쓴다.
    // vmThreads는 worker마다 환경을 한 번 만들고, 파일끼리는 VM context로 계속 분리한다.
    pool: 'vmThreads',
    include: ['src/**/*.test.{ts,tsx}'],
    css: { include: /md-viewer\.css\.ts\.vanilla\.css/ },
    setupFiles: ['./src/shared/config/vitest-setup.ts'],
    restoreMocks: true,
    // CPU 부하가 큰 pre-commit에서는 한 테스트가 3~4초까지 걸려서 기본값(5초)보다 여유를 둔다
    testTimeout: 10_000,
  },
});
