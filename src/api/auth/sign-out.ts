import { data } from 'react-router';
import { AUTH_ERROR } from '~/entities/user';
import { COMMON_ERROR, PATHS } from '~/shared/constants';
import { supabaseContext } from '~/server/supabase/context.server';
import { errorResponse } from '~/server/http/error-response.server';
import { methodHandlers } from '~/server/http/method-handlers.server';
import type { Route } from './+types/sign-out';

export const action = methodHandlers({
  POST: async ({ context }: Route.ActionArgs) => {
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
});
