import { data } from 'react-router';
import { AUTH_ERROR, signInSchema } from '~/entities/auth';
import { API_PATHS, COMMON_ERROR } from '~/shared/constants';
import { getSafeReturnTo } from '~/shared/lib/safe-return-to';
import { supabaseContext } from '~/server/supabase/context.server';
import { errorResponse } from '~/server/http/error-response.server';
import { methodHandlers } from '~/server/http/method-handlers.server';
import type { Route } from './+types/sign-in';

export const action = methodHandlers({
  POST: async ({ request, context }: Route.ActionArgs) => {
    const supabase = context.get(supabaseContext);

    if (!supabase) {
      return errorResponse(COMMON_ERROR.CONTEXT_NOT_FOUND);
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return errorResponse(AUTH_ERROR.INVALID_INPUT);
    }

    const parsedBody = signInSchema.safeParse(body);

    if (!parsedBody.success) {
      return errorResponse(AUTH_ERROR.INVALID_INPUT);
    }

    const callbackUrl = new URL(API_PATHS.AUTH.CALLBACK(), request.url);
    const returnTo = getSafeReturnTo(parsedBody.data.returnTo);

    if (returnTo) {
      callbackUrl.searchParams.set('returnTo', returnTo);
    }

    const { data: oauthData, error } = await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: { redirectTo: callbackUrl.toString() },
    });

    if (error || !oauthData.url) {
      return errorResponse(AUTH_ERROR.OAUTH_FAILED);
    }

    return data({ returnUrl: oauthData.url });
  },
});
