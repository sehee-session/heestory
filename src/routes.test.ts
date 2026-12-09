// @vitest-environment node
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import routes from './routes';

const fileOf = (path: string) =>
  routes.filter((route) => route.path === path).map((route) => route.file);

describe('routes', () => {
  it.each([
    ['users/:username/series', 'pages/manage-series/ui/manage-series.tsx'],
    ['series/:id', 'pages/series/ui/series.tsx'],
    ['api/series', 'api/series/index.ts'],
    ['api/series/:id', 'api/series/id.ts'],
    ['api/series/:id/order', 'api/series/order.ts'],
  ])('%s 경로는 %s 하나에 연결된다', (path, file) => {
    expect(fileOf(path)).toEqual([file]);
  });

  it('pages 라우트는 모두 pages/{슬라이스}/ui 안의 실제 파일을 가리킨다', () => {
    const pageFiles = routes
      .map((route) => route.file)
      .filter((file) => file.startsWith('pages/'));

    expect(pageFiles.length).toBeGreaterThan(0);
    pageFiles.forEach((file) => {
      expect(file).toMatch(/^pages\/[a-z-]+\/ui\/[a-z-]+\.tsx$/);
      expect(existsSync(resolve(__dirname, file))).toBe(true);
    });
  });
});
