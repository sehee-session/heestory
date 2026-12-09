// @vitest-environment node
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
});
