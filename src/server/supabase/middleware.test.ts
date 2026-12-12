// @vitest-environment node
import { createServerClient } from '@supabase/ssr';
import type { RouterContextProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { authUserContext } from '~/server/auth/context.server';
import { createTestContext, TEST_USER } from '~/server/route-test-utils';

import { supabaseContext } from './context.server';
import { supabaseMiddleware } from './middleware.server';

vi.mock('@supabase/ssr', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@supabase/ssr')>()),
  createServerClient: vi.fn(),
}));

type CookieAdapter = {
  setAll: (
    cookies: { name: string; value: string; options: object }[],
    headers: Record<string, string>,
  ) => void;
};

const IMMUTABLE = 'public, max-age=31536000, immutable';
const getClaims = vi.fn();
let cookieAdapter: CookieAdapter;

// 요청을 처리하는 동안 supabase가 세션을 새로 고쳐 로그인 쿠키를 심는 상황
const refreshSessionCookie = () =>
  cookieAdapter.setAll(
    [{ name: 'sb-token', value: 'new', options: { path: '/' } }],
    {},
  );

const run = async (
  response: Response,
  { refreshSession = false }: { refreshSession?: boolean } = {},
) => {
  const context = createTestContext();
  const next = vi.fn(async () => {
    if (refreshSession) {
      refreshSessionCookie();
    }

    return response;
  });

  const result = await supabaseMiddleware(
    {
      request: new Request('https://heestory.test/images/a.png'),
      context: context as unknown as Readonly<RouterContextProvider>,
      params: {},
      unstable_pattern: '',
    } as unknown as Parameters<typeof supabaseMiddleware>[0],
    next,
  );

  return { result: result as Response, context };
};

describe('supabaseMiddleware', () => {
  beforeEach(() => {
    getClaims.mockReset().mockResolvedValue({
      data: {
        claims: {
          sub: TEST_USER.id,
          email: TEST_USER.email,
          user_metadata: { user_name: 'hee' },
        },
      },
    });
    vi.mocked(createServerClient).mockImplementation((_url, _key, options) => {
      cookieAdapter = options.cookies as unknown as CookieAdapter;

      return { auth: { getClaims } } as unknown as ReturnType<
        typeof createServerClient
      >;
    });
  });

  it('로그인 사용자를 context에 넣는다', async () => {
    const { context } = await run(new Response('ok'));

    expect(context.get(authUserContext)).toEqual({
      id: TEST_USER.id,
      email: TEST_USER.email,
      user_metadata: { user_name: 'hee' },
    });
  });

  it('캐시 설정이 없는 응답(화면 등)은 저장하지 않게 한다', async () => {
    const { result } = await run(new Response('page'));

    expect(result.headers.get('Cache-Control')).toBe('private, no-store');
  });

  it('응답이 직접 정한 캐시 설정(이미지)은 그대로 둔다', async () => {
    const { result } = await run(
      new Response('image', { headers: { 'Cache-Control': IMMUTABLE } }),
    );

    expect(result.headers.get('Cache-Control')).toBe(IMMUTABLE);
  });

  it('로그인 쿠키를 새로 심는 응답은 캐시 설정이 있어도 저장하지 않게 한다', async () => {
    const { result } = await run(
      new Response('image', { headers: { 'Cache-Control': IMMUTABLE } }),
      { refreshSession: true },
    );

    expect(result.headers.get('Set-Cookie')).toContain('sb-token=new');
    expect(result.headers.get('Cache-Control')).toBe('private, no-store');
  });
});

describe('supabaseMiddleware: 한 요청 안의 로그인과 로그아웃', () => {
  const base64 = (value: string) => Buffer.from(value).toString('base64url');
  const accessToken = [
    base64(JSON.stringify({ alg: 'HS256', typ: 'JWT' })),
    base64(JSON.stringify({ sub: TEST_USER.id, exp: 4_000_000_000 })),
    'signature',
  ].join('.');

  beforeEach(async () => {
    const actual =
      await vi.importActual<typeof import('@supabase/ssr')>('@supabase/ssr');

    vi.mocked(createServerClient).mockImplementation(actual.createServerClient);
    vi.stubGlobal('fetch', async (url: RequestInfo | URL) =>
      String(url).includes('/token')
        ? Response.json({
            access_token: accessToken,
            refresh_token: 'refresh',
            token_type: 'bearer',
            expires_in: 3600,
            user: { id: TEST_USER.id },
          })
        : new Response(null, { status: 204 }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('방금 만든 세션을 로그아웃하면 세션 쿠키를 지운다', async () => {
    const context = createTestContext();
    const next = vi.fn(async () => {
      const supabase = context.get(supabaseContext)!;

      await supabase.auth.exchangeCodeForSession('code');
      await supabase.auth.signOut({ scope: 'local' });

      return new Response('ok');
    });

    const result = (await supabaseMiddleware(
      {
        request: new Request('https://heestory.test/api/auth/callback', {
          headers: {
            Cookie: `sb-project-auth-token-code-verifier=base64-${base64('"verifier"')}`,
          },
        }),
        context: context as unknown as Readonly<RouterContextProvider>,
        params: {},
        unstable_pattern: '',
      } as unknown as Parameters<typeof supabaseMiddleware>[0],
      next,
    )) as Response;

    const sessionCookies = result.headers
      .getSetCookie()
      .filter((cookie) => cookie.startsWith('sb-project-auth-token='));

    expect(sessionCookies.at(-1)).toContain('Max-Age=0');
  });
});
