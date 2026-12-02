import { data } from 'react-router';
import { updateUserIntroSchema, USER_ERROR } from '~/entities/user';
import { createUserRepository } from '~/server/user/repository.server';
import { requireAuth } from '~/server/auth/require-auth.server';
import { COMMON_ERROR } from '~/shared/constants';
import { createSessionRepository } from '~/server/supabase/repository.server';
import type { Route } from './+types/id';

export const action = async ({
  params,
  request,
  context,
}: Route.ActionArgs) => {
  if (request.method !== 'PATCH') {
    return data(
      { error: COMMON_ERROR.METHOD_NOT_ALLOWED.message },
      {
        status: COMMON_ERROR.METHOD_NOT_ALLOWED.status,
        headers: { Allow: 'PATCH' },
      },
    );
  }

  const authUser = requireAuth(request, context);

  const userRepository = await createSessionRepository(
    context,
    createUserRepository,
  );

  const { id } = params;
  if (!id) {
    return data(
      { error: USER_ERROR.ID_REQUIRED.message },
      { status: USER_ERROR.ID_REQUIRED.status },
    );
  }

  if (authUser.id !== id) {
    return data(
      { error: COMMON_ERROR.FORBIDDEN.message },
      { status: COMMON_ERROR.FORBIDDEN.status },
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return data(
      { error: USER_ERROR.INVALID_INPUT.message },
      { status: USER_ERROR.INVALID_INPUT.status },
    );
  }

  const parsedBody = updateUserIntroSchema.safeParse(body);

  if (!parsedBody.success) {
    return data(
      { error: USER_ERROR.INVALID_INPUT.message },
      { status: USER_ERROR.INVALID_INPUT.status },
    );
  }

  const result = await userRepository.editUserIntro({
    id,
    intro: parsedBody.data.intro,
  });

  if (!result?.username) {
    return data(
      { error: USER_ERROR.UPDATE_FAILED.message },
      { status: USER_ERROR.UPDATE_FAILED.status },
    );
  }

  return data(result, { status: 200 });
};
