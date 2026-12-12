import { redirect } from 'react-router';
import { SIGN_IN_ERROR } from '~/entities/user';
import { createUserRepository } from '~/server/user/repository.server';
import { PATHS } from '~/shared/constants';
import { getSafeReturnTo } from '~/shared/lib';
import { supabaseContext } from '~/server/supabase/context.server';
import { createSessionRepository } from '~/server/supabase/repository.server';
import { handleApiError } from '~/server/http/handle-api-error.server';
import type { Route } from './+types/callback';

const getSignInUrl = (returnTo: string | null, error?: string) => {
  const params = new URLSearchParams();

  if (returnTo) {
    params.set('returnTo', returnTo);
  }

  if (error) {
    params.set(SIGN_IN_ERROR.PARAM, error);
  }

  const query = params.toString();

  return query ? `${PATHS.AUTH.SIGN_IN}?${query}` : PATHS.AUTH.SIGN_IN;
};

export const loader = handleApiError(
  async ({ request, context }: Route.LoaderArgs) => {
    const supabase = context.get(supabaseContext);

    const url = new URL(request.url);
    const code = url.searchParams.get('code');
    const returnTo = getSafeReturnTo(url.searchParams.get('returnTo'));

    if (!supabase || !code) {
      return redirect(getSignInUrl(returnTo));
    }

    const { data: authData, error } =
      await supabase.auth.exchangeCodeForSession(code);

    if (error || !authData.user || !authData.session) {
      return redirect(getSignInUrl(returnTo));
    }

    try {
      const userRepository = await createSessionRepository(
        context,
        createUserRepository,
      );

      await userRepository.syncUserProfile();
    } catch (error) {
      console.error('Failed to sync user profile:', error);
      await supabase.auth.signOut({ scope: 'local' });

      return redirect(getSignInUrl(returnTo, SIGN_IN_ERROR.PROFILE));
    }

    return redirect(returnTo ?? PATHS.HOME);
  },
);
