import type { CookieOptions } from '@supabase/ssr';
import {
  createServerClient,
  parseCookieHeader,
  serializeCookieHeader,
} from '@supabase/ssr';
import type { MiddlewareFunction } from 'react-router';
import { authUserContext } from '~/server/auth/context.server';
import { cloudflareContext } from '~/server/cloudflare/context.server';
import { supabaseContext } from './context.server';

type PendingCookie = {
  name: string;
  value: string;
  options: CookieOptions;
};

export const supabaseMiddleware: MiddlewareFunction<Response> = async (
  { request, context },
  next,
) => {
  const pendingCookies: PendingCookie[] = [];
  const pendingHeaders: Record<string, string> = {};

  const { env } = context.get(cloudflareContext);

  const supabase = createServerClient(
    env.SUPABASE_URL,
    env.SUPABASE_PUBLISHABLE_KEY,
    {
      cookieOptions: {
        httpOnly: true,
        secure: !import.meta.env.DEV,
      },
      cookies: {
        getAll() {
          const cookies = new Map(
            [
              ...parseCookieHeader(request.headers.get('Cookie') ?? ''),
              ...pendingCookies,
            ].map(({ name, value }) => [name, value]),
          );

          return Array.from(cookies, ([name, value]) => ({
            name,
            value,
          })).filter(({ value }) => value);
        },
        setAll(cookiesToSet, headers) {
          pendingCookies.push(...cookiesToSet);
          Object.assign(pendingHeaders, headers);
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;

  const userMetadata = claims?.user_metadata;

  context.set(
    authUserContext,
    claims?.sub
      ? {
          id: claims.sub,
          email: typeof claims.email === 'string' ? claims.email : null,
          user_metadata:
            typeof userMetadata === 'object' &&
            userMetadata !== null &&
            !Array.isArray(userMetadata)
              ? (userMetadata as Record<string, unknown>)
              : {},
        }
      : null,
  );
  context.set(supabaseContext, supabase);

  const response = await next();

  for (const { name, value, options } of pendingCookies) {
    response.headers.append(
      'Set-Cookie',
      serializeCookieHeader(name, value, options),
    );
  }

  for (const [key, value] of Object.entries(pendingHeaders)) {
    response.headers.set(key, value);
  }

  if (pendingCookies.length > 0 || !response.headers.has('Cache-Control')) {
    response.headers.set('Cache-Control', 'private, no-store');
  }

  return response;
};
