// @vitest-environment node
import { createClient } from '@supabase/supabase-js';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  createSupabaseMock,
  createTestContext,
  routeArgs,
  TEST_ENV,
  TEST_USER,
  toRouteResult,
  type SupabaseMock,
} from '~/shared/config/route-test-utils';

import { action } from './withdrawal';

vi.mock('@supabase/supabase-js', () => ({ createClient: vi.fn() }));

const deleteUser = vi.fn();

let supabase: SupabaseMock | null;

const run = (method = 'DELETE') =>
  action(
    routeArgs({
      request: new Request('https://heestory.test/api/auth/withdrawal', {
        method,
      }),
      context: createTestContext({ supabase }),
    }),
  );

describe('DELETE /api/auth/withdrawal', () => {
  beforeEach(() => {
    supabase = createSupabaseMock();
    deleteUser.mockReset().mockResolvedValue({ error: null });
    vi.mocked(createClient).mockReturnValue({
      auth: { admin: { deleteUser } },
    } as unknown as ReturnType<typeof createClient>);
  });

  it('관리자 권한으로 본인 계정을 지우고 로그아웃한다', async () => {
    const result = await toRouteResult(await run());

    expect(result).toMatchObject({ status: 200, body: {} });
    expect(createClient).toHaveBeenCalledWith(
      TEST_ENV.SUPABASE_URL,
      TEST_ENV.SUPABASE_SECRET_KEY,
      { auth: { autoRefreshToken: false, persistSession: false } },
    );
    expect(deleteUser).toHaveBeenCalledWith(TEST_USER.id);
    expect(supabase!.auth.signOut).toHaveBeenCalledWith({ scope: 'local' });
  });

  it('DELETE가 아니면 405와 Allow 헤더를 돌려준다', async () => {
    const result = await toRouteResult(await run('POST'));

    expect(result.status).toBe(405);
    expect(result.headers.get('Allow')).toBe('DELETE');
    expect(deleteUser).not.toHaveBeenCalled();
  });

  it('supabase context가 없으면 500', async () => {
    supabase = null;

    expect((await toRouteResult(await run())).status).toBe(500);
  });

  it.each([
    ['사용자가 없으면', { data: { user: null }, error: null }],
    ['조회에 실패하면', { data: { user: null }, error: new Error('x') }],
  ])('%s 401이고 계정을 지우지 않는다', async (_, response) => {
    supabase!.auth.getUser.mockResolvedValue(response);

    const result = await toRouteResult(await run());

    expect(result).toMatchObject({
      status: 401,
      body: { error: '로그인이 필요합니다.' },
    });
    expect(deleteUser).not.toHaveBeenCalled();
  });

  it('계정 삭제에 실패하면 500이고 로그아웃하지 않는다', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    deleteUser.mockResolvedValue({
      error: { message: 'boom', code: 'unexpected' },
    });

    const result = await toRouteResult(await run());

    expect(result).toMatchObject({
      status: 500,
      body: { error: '회원 탈퇴에 실패했습니다.' },
    });
    expect(supabase!.auth.signOut).not.toHaveBeenCalled();
  });

  it('계정을 지운 뒤 로그아웃에 실패해도 탈퇴는 성공으로 응답한다', async () => {
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    supabase!.auth.signOut.mockResolvedValue({ error: new Error('x') });

    const result = await toRouteResult(await run());

    expect(result).toMatchObject({ status: 200, body: {} });
    expect(deleteUser).toHaveBeenCalledWith(TEST_USER.id);
    expect(consoleError).toHaveBeenCalled();
  });
});
