// @vitest-environment node
import { describe, expect, it } from 'vitest';

import {
  catchRouteResult,
  createTestContext,
  TEST_USER,
} from '~/server/route-test-utils';

import { requireApiAuth } from './require-api-auth.server';

describe('requireApiAuth', () => {
  it('로그인한 사용자면 user를 돌려준다', () => {
    const context = createTestContext({ user: TEST_USER });

    expect(requireApiAuth(context)).toBe(TEST_USER);
  });

  it('비로그인이면 이동시키지 않고 401 { error }를 던진다', async () => {
    const context = createTestContext({ user: null });

    const result = await catchRouteResult(async () => requireApiAuth(context));

    expect(result).toMatchObject({
      status: 401,
      body: { error: '로그인이 필요합니다.' },
    });
    expect(result.headers.get('Location')).toBeNull();
  });
});
