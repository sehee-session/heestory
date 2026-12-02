// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest';

import {
  createSupabaseMock,
  createTestContext,
  routeArgs,
  toRouteResult,
  type SupabaseMock,
} from '~/server/route-test-utils';

import { action } from './sign-out';

let supabase: SupabaseMock | null;

const run = () =>
  action(
    routeArgs({
      request: new Request('https://heestory.test/api/auth/sign-out', {
        method: 'POST',
      }),
      context: createTestContext({ supabase }),
    }),
  );

describe('POST /api/auth/sign-out', () => {
  beforeEach(() => {
    supabase = createSupabaseMock();
  });

  it('현재 기기에서 로그아웃하고 홈 주소를 돌려준다', async () => {
    const result = await toRouteResult(await run());

    expect(result).toMatchObject({ status: 200, body: { returnUrl: '/' } });
    expect(supabase!.auth.signOut).toHaveBeenCalledWith({ scope: 'local' });
  });

  it('supabase context가 없으면 500', async () => {
    supabase = null;

    expect((await toRouteResult(await run())).status).toBe(500);
  });

  it('로그아웃에 실패하면 500', async () => {
    supabase!.auth.signOut.mockResolvedValue({ error: new Error('x') });

    const result = await toRouteResult(await run());

    expect(result).toMatchObject({
      status: 500,
      body: { error: '로그아웃에 실패했습니다.' },
    });
  });

  it('POST가 아니면 405와 Allow 헤더를 돌려준다', async () => {
    const result = await toRouteResult(
      await action(
        routeArgs({
          request: new Request('https://heestory.test/api/auth/sign-out', {
            method: 'PUT',
          }),
          context: createTestContext({ supabase: createSupabaseMock() }),
        }),
      ),
    );

    expect(result).toMatchObject({
      status: 405,
      body: { error: '허용되지 않은 요청 방식입니다.' },
    });
    expect(result.headers.get('Allow')).toBe('POST');
  });
});
