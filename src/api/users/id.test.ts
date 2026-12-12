// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createUserRepository } from '~/server/user/repository.server';
import type { AuthUser } from '~/entities/user';
import {
  catchRouteResult,
  createSupabaseMock,
  createTestContext,
  jsonRequest,
  routeArgs,
  TEST_ENV,
  TEST_USER,
  toRouteResult,
  type SupabaseMock,
} from '~/server/route-test-utils';

import { action } from './id';

vi.mock('~/server/user/repository.server', () => ({
  createUserRepository: vi.fn(),
}));

const ENDPOINT = `https://heestory.test/api/users/${TEST_USER.id}`;
const editUserIntro = vi.fn();

let supabase: SupabaseMock | null;

const run = (
  request: Request,
  {
    id = TEST_USER.id,
    user = TEST_USER,
  }: { id?: string; user?: AuthUser | null } = {},
) =>
  action(
    routeArgs({
      request,
      params: { id },
      context: createTestContext({ user, supabase }),
    }),
  );

describe('PATCH /api/users/:id', () => {
  beforeEach(() => {
    supabase = createSupabaseMock();
    editUserIntro.mockReset().mockResolvedValue({ username: 'hee' });
    vi.mocked(createUserRepository).mockReturnValue({
      editUserIntro,
    } as unknown as ReturnType<typeof createUserRepository>);
  });

  it('본인 자기소개를 수정하고 username을 돌려준다', async () => {
    const result = await toRouteResult(
      await run(jsonRequest(ENDPOINT, 'PATCH', { intro: 'hello' })),
    );

    expect(result).toMatchObject({ status: 200, body: { username: 'hee' } });
    expect(editUserIntro).toHaveBeenCalledWith({
      id: TEST_USER.id,
      intro: 'hello',
    });
    expect(createUserRepository).toHaveBeenCalledWith({
      url: TEST_ENV.SUPABASE_URL,
      apiKey: TEST_ENV.SUPABASE_PUBLISHABLE_KEY,
      accessToken: 'access-token',
    });
  });

  it('PATCH가 아니면 405와 Allow 헤더를 돌려준다', async () => {
    const result = await toRouteResult(
      await run(jsonRequest(ENDPOINT, 'POST')),
    );

    expect(result.status).toBe(405);
    expect(result.headers.get('Allow')).toBe('PATCH');
  });

  it('비로그인이면 401', async () => {
    const result = await catchRouteResult(() =>
      run(jsonRequest(ENDPOINT, 'PATCH', { intro: 'x' }), { user: null }),
    );

    expect(result).toMatchObject({
      status: 401,
      body: { error: '로그인이 필요합니다.' },
    });
  });

  it('supabase context가 없으면 500', async () => {
    supabase = null;

    const result = await catchRouteResult(() =>
      run(jsonRequest(ENDPOINT, 'PATCH', { intro: 'x' })),
    );

    expect(result.status).toBe(500);
  });

  it('세션이 없으면 401', async () => {
    supabase!.auth.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });

    const result = await catchRouteResult(() =>
      run(jsonRequest(ENDPOINT, 'PATCH', { intro: 'x' })),
    );

    expect(result.status).toBe(401);
  });

  it('id가 없으면 400', async () => {
    const result = await toRouteResult(
      await run(jsonRequest(ENDPOINT, 'PATCH', { intro: 'x' }), { id: '' }),
    );

    expect(result).toMatchObject({
      status: 400,
      body: { error: '사용자 ID가 필요합니다.' },
    });
  });

  it('다른 사람의 프로필은 403', async () => {
    const result = await toRouteResult(
      await run(jsonRequest(ENDPOINT, 'PATCH', { intro: 'x' }), {
        id: 'someone-else',
      }),
    );

    expect(result).toMatchObject({
      status: 403,
      body: { error: '접근 권한이 없습니다.' },
    });
    expect(editUserIntro).not.toHaveBeenCalled();
  });

  it.each([
    ['JSON이 아닌 body', new Request(ENDPOINT, { method: 'PATCH', body: 'x' })],
    ['문자열이 아닌 intro', jsonRequest(ENDPOINT, 'PATCH', { intro: 1 })],
  ])('%s 은 400', async (_, request) => {
    const result = await toRouteResult(await run(request));

    expect(result.status).toBe(400);
    expect(editUserIntro).not.toHaveBeenCalled();
  });

  it('수정 결과가 없으면 500', async () => {
    editUserIntro.mockResolvedValue(undefined);

    const result = await toRouteResult(
      await run(jsonRequest(ENDPOINT, 'PATCH', { intro: 'x' })),
    );

    expect(result).toMatchObject({
      status: 500,
      body: { error: '사용자 수정에 실패했습니다.' },
    });
  });
});
