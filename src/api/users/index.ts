import { data } from 'react-router';
import { USER_ERROR } from '~/entities/user';
import { createUserRepository } from '~/server/user/repository.server';
import { createPublicRepository } from '~/server/supabase/repository.server';
import type { Route } from './+types';

export const loader = async ({ request, context }: Route.LoaderArgs) => {
  const url = new URL(request.url);
  const username = url.searchParams.get('username');

  if (!username) {
    return data(USER_ERROR.USERNAME_REQUIRED.message, {
      status: USER_ERROR.USERNAME_REQUIRED.status,
    });
  }

  const userRepository = createPublicRepository(context, createUserRepository);

  const user = await userRepository.fetchUser(username);

  if (!user) {
    return data(USER_ERROR.NOT_FOUND.message, {
      status: USER_ERROR.NOT_FOUND.status,
    });
  }

  return data(user);
};
