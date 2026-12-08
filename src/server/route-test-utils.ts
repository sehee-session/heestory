import type { SupabaseClient } from '@supabase/supabase-js';
import { GraphQLError } from 'graphql';
import { ClientError } from 'graphql-request';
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

export const toRouteResult = async (result: unknown): Promise<RouteResult> => {
  if (result instanceof Response) {
    const text = await result.text();
    let body: unknown = text;

    try {
      body = JSON.parse(text);
    } catch {}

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

export const routeArgs = <T>(args: {
  request: Request;
  context: RouterContextProvider;
  params?: Record<string, string | undefined>;
}) => ({ params: {}, unstable_pattern: '', ...args }) as unknown as T;

export const graphqlClientError = (...messages: string[]) =>
  new ClientError(
    {
      data: null,
      errors: messages.map((message) => new GraphQLError(message)),
      status: 200,
      headers: new Headers(),
      body: '',
    },
    { query: 'mutation' },
  );
