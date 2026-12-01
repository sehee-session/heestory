// @vitest-environment node
import { describe, expect, it } from 'vitest';

import {
  catchRouteResult,
  createTestContext,
  routeArgs,
  TEST_USER,
  toRouteResult,
} from '~/shared/config/route-test-utils';

import { loader as notFoundLoader } from './not-found';
import { loader as signInLoader } from './sign-in';

describe('not-found 페이지 loader', () => {
  it('404 상태를 돌려준다', async () => {
    expect(await toRouteResult(notFoundLoader())).toMatchObject({
      status: 404,
      body: null,
    });
  });
});

describe('sign-in 페이지 loader', () => {
  const args = (url: string, user = TEST_USER as typeof TEST_USER | null) =>
    routeArgs<never>({
      request: new Request(`https://heestory.test${url}`),
      context: createTestContext({ user }),
    });

  it('비로그인이면 로그인 페이지를 보여준다', async () => {
    await expect(signInLoader(args('/sign-in', null))).resolves.toBeUndefined();
  });

  it('이미 로그인했으면 returnTo로 보낸다', async () => {
    const result = await catchRouteResult(() =>
      signInLoader(args('/sign-in?returnTo=%2Fstories%2Fnew')),
    );

    expect(result.status).toBe(302);
    expect(result.headers.get('Location')).toBe('/stories/new');
  });

  it('이미 로그인했고 returnTo가 외부 주소면 홈으로 보낸다', async () => {
    const result = await catchRouteResult(() =>
      signInLoader(args('/sign-in?returnTo=https%3A%2F%2Fevil.test')),
    );

    expect(result.headers.get('Location')).toBe('/');
  });
});
