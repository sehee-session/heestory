import { data } from 'react-router';
import { AUTH_ERROR } from '~/entities/user';
import { COMMON_ERROR } from '~/shared/constants';
import { createSupabaseAdminClient } from '~/server/supabase/admin.server';
import { supabaseContext } from '~/server/supabase/context.server';
import { errorResponse } from '~/server/http/error-response.server';
import { methodHandlers } from '~/server/http/method-handlers.server';
import type { Route } from './+types/withdrawal';

export const action = methodHandlers({
  DELETE: async ({ context }: Route.ActionArgs) => {
    const supabase = context.get(supabaseContext);

    if (!supabase) {
      return errorResponse(COMMON_ERROR.CONTEXT_NOT_FOUND);
    }

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return errorResponse(COMMON_ERROR.UNAUTHORIZED);
    }

    const supabaseAdmin = createSupabaseAdminClient(context);

    const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(
      user.id,
    );

    if (deleteError) {
      console.error(deleteError.message, deleteError.code);

      return errorResponse(AUTH_ERROR.WITHDRAWAL_FAILED);
    }

    const { error: signOutError } = await supabase.auth.signOut({
      scope: 'local',
    });

    if (signOutError) {
      console.error(
        'Failed to sign out after withdrawal:',
        signOutError.message,
      );
    }

    return data({});
  },
});
