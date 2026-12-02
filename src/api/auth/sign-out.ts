import { data } from 'react-router';
import { AUTH_ERROR } from '~/entities/auth';
import { COMMON_ERROR, PATHS } from '~/shared/constants';
import { supabaseContext } from '~/server/supabase/context.server';
import type { Route } from './+types/sign-out';
import { errorResponse } from '~/server/http/error-response.server';
import { checkMethod } from '~/server/http/method.server';
import { handleApiError } from '~/server/http/handle-api-error.server';

export const action = handleApiError(
  async ({ request, context }: Route.ActionArgs) => {
    const methodError = checkMethod(request, ['POST']);

    if (methodError) {
      return methodError;
    }

    const supabase = context.get(supabaseContext);

    if (!supabase) {
      return errorResponse(COMMON_ERROR.CONTEXT_NOT_FOUND);
    }

    const { error } = await supabase.auth.signOut({ scope: 'local' });

    if (error) {
      return errorResponse(AUTH_ERROR.SIGN_OUT_FAILED);
    }

    return data({ returnUrl: PATHS.HOME });
  },
);
