// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest';

import {
  createSupabaseMock,
  createTestContext,
  jsonRequest,
  routeArgs,
  toRouteResult,
  type SupabaseMock,
} from '~/server/route-test-utils';

import { action } from './sign-in';

const ENDPOINT = 'https://heestory.test/api/auth/sign-in';

let supabase: SupabaseMock | null;

const run = (request: Request) =>
  action(routeArgs({ request, context: createTestContext({ supabase }) }));

const redirectTo = () =>
  new URL(supabase!.auth.signInWithOAuth.mock.lastCall![0].options.redirectTo);

describe('POST /api/auth/sign-in', () => {
  beforeEach(() => {
    supabase = createSupabaseMock();
    supabase.auth.signInWithOAuth.mockResolvedValue({
      data: { url: 'https://github.com/login/oauth/authorize?x=1' },
      error: null,
    });
  });

  it('GitHub OAuth 주소를 돌려준다', async () => {
    const result = await toRouteResult(
      await run(jsonRequest(ENDPOINT, 'POST', { returnTo: '/stories/new' })),
    );

    expect(result).toMatchObject({
      status: 200,
      body: { returnUrl: 'https://github.com/login/oauth/authorize?x=1' },
    });
    expect(supabase!.auth.signInWithOAuth).toHaveBeenCalledWith({
      provider: 'github',
      options: { redirectTo: expect.any(String) },
    });
  });

  it('콜백 주소에 안전한 returnTo를 붙인다', async () => {
    await run(jsonRequest(ENDPOINT, 'POST', { returnTo: '/stories/new?x=1' }));

    expect(redirectTo().origin).toBe('https://heestory.test');
    expect(redirectTo().pathname).toBe('/api/auth/callback');
    expect(redirectTo().searchParams.get('returnTo')).toBe('/stories/new?x=1');
  });

  it.each(['', 'https://evil.test', '//evil.test', '/\\evil.test', 'stories'])(
    'returnTo가 %j 이면 콜백 주소에 붙이지 않는다',
    async (returnTo) => {
      await run(jsonRequest(ENDPOINT, 'POST', { returnTo }));

      expect(redirectTo().searchParams.has('returnTo')).toBe(false);
    },
  );

  it('supabase context가 없으면 500', async () => {
    supabase = null;

    const result = await toRouteResult(
      await run(jsonRequest(ENDPOINT, 'POST', { returnTo: '/' })),
    );

    expect(result).toMatchObject({
      status: 500,
      body: { error: '인증 정보를 찾을 수 없습니다.' },
    });
  });

  it('JSON이 아닌 body는 400', async () => {
    const result = await toRouteResult(
      await run(new Request(ENDPOINT, { method: 'POST', body: 'x' })),
    );

    expect(result).toMatchObject({
      status: 400,
      body: { error: '잘못된 요청입니다.' },
    });
    expect(supabase!.auth.signInWithOAuth).not.toHaveBeenCalled();
  });

  it('returnTo가 없으면 400', async () => {
    const result = await toRouteResult(
      await run(jsonRequest(ENDPOINT, 'POST', {})),
    );

    expect(result).toMatchObject({
      status: 400,
      body: { error: '잘못된 요청입니다.' },
    });
    expect(supabase!.auth.signInWithOAuth).not.toHaveBeenCalled();
  });

  it.each([
    ['에러가 나면', { data: { url: null }, error: new Error('x') }],
    ['url이 없으면', { data: { url: null }, error: null }],
  ])('OAuth 요청에서 %s 500', async (_, response) => {
    supabase!.auth.signInWithOAuth.mockResolvedValue(response);

    const result = await toRouteResult(
      await run(jsonRequest(ENDPOINT, 'POST', { returnTo: '/' })),
    );

    expect(result.status).toBe(500);
  });

  it('POST가 아니면 405와 Allow 헤더를 돌려준다', async () => {
    const result = await toRouteResult(
      await action(
        routeArgs({
          request: new Request('https://heestory.test/api/auth/sign-in', {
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
