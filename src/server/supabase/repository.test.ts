// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';

import {
  catchRouteResult,
  createSupabaseMock,
  createTestContext,
  TEST_ENV,
  TEST_USER,
} from '../route-test-utils';
import {
  createPublicRepository,
  createSessionRepository,
} from './repository.server';

const createRepository = vi.fn((config: unknown) => ({ config }));

describe('createPublicRepository', () => {
  it('env의 URL과 publishable key로 토큰 없이 만든다', () => {
    const repository = createPublicRepository(
      createTestContext(),
      createRepository,
    );

    expect(repository.config).toEqual({
      url: TEST_ENV.SUPABASE_URL,
      apiKey: TEST_ENV.SUPABASE_PUBLISHABLE_KEY,
    });
  });
});

describe('createSessionRepository', () => {
  it('세션의 access token을 붙여 만든다', async () => {
    const repository = await createSessionRepository(
      createTestContext({ user: TEST_USER, supabase: createSupabaseMock() }),
      createRepository,
    );

    expect(repository.config).toEqual({
      url: TEST_ENV.SUPABASE_URL,
      apiKey: TEST_ENV.SUPABASE_PUBLISHABLE_KEY,
      accessToken: 'access-token',
    });
  });

  it('supabase context가 없으면 500을 throw한다', async () => {
    const result = await catchRouteResult(() =>
      createSessionRepository(
        createTestContext({ user: TEST_USER, supabase: null }),
        createRepository,
      ),
    );

    expect(result).toMatchObject({
      status: 500,
      body: { error: '인증 정보를 찾을 수 없습니다.' },
    });
  });

  it.each([
    ['세션이 없으면', { data: { session: null }, error: null }],
    [
      '세션 조회에 실패하면',
      { data: { session: null }, error: new Error('x') },
    ],
  ])('%s 401을 throw한다', async (_, sessionResult) => {
    const supabase = createSupabaseMock();
    supabase.auth.getSession.mockResolvedValue(sessionResult);

    const result = await catchRouteResult(() =>
      createSessionRepository(
        createTestContext({ user: TEST_USER, supabase }),
        createRepository,
      ),
    );

    expect(result).toMatchObject({
      status: 401,
      body: { error: '인증 세션을 확인할 수 없습니다.' },
    });
  });
});
