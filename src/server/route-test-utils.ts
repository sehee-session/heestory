import type { SupabaseClient } from '@supabase/supabase-js';
import { RouterContextProvider } from 'react-router';
import { vi } from 'vitest';

import type { AuthUser } from '~/entities/auth';
import { authUserContext } from '~/server/auth/context.server';
import { cloudflareContext } from '~/server/cloudflare/context.server';
import { supabaseContext } from '~/server/supabase/context.server';

export const TEST_ENV = {
  SUPABASE_URL: 'https://project.supabase.test',
  SUPABASE_PUBLISHABLE_KEY: 'publishable-key',
  SUPABASE_SECRET_KEY: 'secret-key',
};

export const TEST_USER: AuthUser = {
  id: '3f6c2a8e-5b1d-4c7a-9e2f-1a2b3c4d5e6f',
  email: 'hee@example.com',
  user_metadata: { user_name: 'hee', avatar_url: 'https://cdn.test/hee.png' },
};

// supabase.auth 중 라우트에서 쓰는 메서드만 가짜로 만든다
export const createSupabaseMock = () => ({
  auth: {
    getSession: vi.fn().mockResolvedValue({
      data: { session: { access_token: 'access-token' } },
      error: null,
    }),
    getUser: vi.fn().mockResolvedValue({
      data: { user: { id: TEST_USER.id } },
      error: null,
    }),
    signOut: vi.fn().mockResolvedValue({ error: null }),
    signInWithOAuth: vi.fn(),
    exchangeCodeForSession: vi.fn(),
  },
});

export type SupabaseMock = ReturnType<typeof createSupabaseMock>;

type TestContextOptions = {
  user?: AuthUser | null;
  supabase?: SupabaseMock | null;
  env?: Record<string, unknown>;
};

// 서버 미들웨어가 채워 주는 context(인증 사용자, supabase, cloudflare env)를 직접 구성한다
export const createTestContext = ({
  user = null,
  supabase = null,
  env = {},
}: TestContextOptions = {}) => {
  const context = new RouterContextProvider();

  context.set(authUserContext, user);
  context.set(supabaseContext, supabase as unknown as SupabaseClient | null);
  context.set(cloudflareContext, {
    env: { ...TEST_ENV, ...env } as unknown as Env,
    ctx: {} as ExecutionContext,
  });

  return context;
};

type RouteResult = { status: number; body: unknown; headers: Headers };

// loader/action이 돌려준 data() / Response를 같은 모양으로 맞춘다
export const toRouteResult = async (result: unknown): Promise<RouteResult> => {
  if (result instanceof Response) {
    const text = await result.text();
    let body: unknown = text;

    try {
      body = JSON.parse(text);
    } catch {
      // JSON이 아니면 텍스트 그대로 둔다
    }

    return { status: result.status, body, headers: result.headers };
  }

  if (
    typeof result === 'object' &&
    result !== null &&
    'type' in result &&
    result.type === 'DataWithResponseInit'
  ) {
    const { data, init } = result as unknown as {
      data: unknown;
      init: ResponseInit | null;
    };

    return {
      status: init?.status ?? 200,
      body: data,
      headers: new Headers(init?.headers),
    };
  }

  return { status: 200, body: result, headers: new Headers() };
};

// loader/action이 throw한 redirect·data()를 잡아서 결과로 돌려준다
export const catchRouteResult = async (run: () => Promise<unknown>) => {
  try {
    await run();
  } catch (thrown) {
    return toRouteResult(thrown);
  }

  throw new Error('loader/action이 throw하지 않았습니다.');
};

export const jsonRequest = (
  url: string,
  method: string,
  body?: unknown,
): Request =>
  new Request(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

// React Router가 넘기는 loader/action 인자 중 테스트에 필요한 것만 채운다
export const routeArgs = <T>(args: {
  request: Request;
  context: RouterContextProvider;
  params?: Record<string, string | undefined>;
}) => ({ params: {}, unstable_pattern: '', ...args }) as unknown as T;
