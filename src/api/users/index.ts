import { data } from 'react-router';
import { USER_ERROR } from '~/entities/user';
import { createUserRepository } from '~/server/user/repository.server';
import { createPublicRepository } from '~/server/supabase/repository.server';
import { errorResponse } from '~/server/http/error-response.server';
import { handleApiError } from '~/server/http/handle-api-error.server';
import type { Route } from './+types';

export const loader = handleApiError(
  async ({ request, context }: Route.LoaderArgs) => {
    const url = new URL(request.url);
    const username = url.searchParams.get('username');

    if (!username) {
      return errorResponse(USER_ERROR.USERNAME_REQUIRED);
    }

    const userRepository = createPublicRepository(
      context,
      createUserRepository,
    );

    const user = await userRepository.fetchUser(username);

    if (!user) {
      return errorResponse(USER_ERROR.NOT_FOUND);
    }

    return data(user);
  },
);
