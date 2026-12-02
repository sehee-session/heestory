// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  createTestContext,
  routeArgs,
  toRouteResult,
} from '~/server/route-test-utils';

import { loader } from './index';

const get = vi.fn();

const run = (key: string | undefined) =>
  loader(
    routeArgs({
      request: new Request(`https://heestory.test/images/${key ?? ''}`),
      params: { '*': key },
      context: createTestContext({ env: { IMAGES: { get } } }),
    }),
  );

describe('GET /images/*', () => {
  beforeEach(() => {
    get.mockReset();
  });

  it('R2 객체를 메타데이터·etag·캐시 헤더와 함께 돌려준다', async () => {
    get.mockResolvedValue({
      body: 'image-bytes',
      httpEtag: '"etag-1"',
      writeHttpMetadata: (headers: Headers) =>
        headers.set('content-type', 'image/png'),
    });

    const response = await run('stories/a.png');

    expect(get).toHaveBeenCalledWith('stories/a.png');
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('image/png');
    expect(response.headers.get('etag')).toBe('"etag-1"');
    expect(response.headers.get('cache-control')).toBe(
      'public, max-age=31536000, immutable',
    );
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
    expect(await response.text()).toBe('image-bytes');
  });

  it.each([undefined, ''])('key가 %j 이면 404', async (key) => {
    const result = await toRouteResult(await run(key));

    expect(result).toMatchObject({
      status: 404,
      body: { error: '요청한 리소스를 찾을 수 없습니다.' },
    });
    expect(get).not.toHaveBeenCalled();
  });

  it('객체가 없으면 404', async () => {
    get.mockResolvedValue(null);

    expect((await toRouteResult(await run('missing.png'))).status).toBe(404);
  });
});
