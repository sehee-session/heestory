import { data } from 'react-router';
import { updateUserIntroSchema, USER_ERROR } from '~/entities/user';
import { createUserRepository } from '~/server/user/repository.server';
import { requireAuth } from '~/server/auth/require-auth.server';
import { COMMON_ERROR } from '~/shared/constants';
import { createSessionRepository } from '~/server/supabase/repository.server';
import { errorResponse } from '~/server/http/error-response.server';
import { checkMethod } from '~/server/http/method.server';
import { handleApiError } from '~/server/http/handle-api-error.server';
import type { Route } from './+types/id';

export const action = handleApiError(
  async ({ params, request, context }: Route.ActionArgs) => {
    const methodError = checkMethod(request, ['PATCH']);

    if (methodError) {
      return methodError;
    }

    const authUser = requireAuth(request, context);

    const userRepository = await createSessionRepository(
      context,
      createUserRepository,
    );

    const { id } = params;
    if (!id) {
      return errorResponse(USER_ERROR.ID_REQUIRED);
    }

    if (authUser.id !== id) {
      return errorResponse(COMMON_ERROR.FORBIDDEN);
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return errorResponse(USER_ERROR.INVALID_INPUT);
    }

    const parsedBody = updateUserIntroSchema.safeParse(body);

    if (!parsedBody.success) {
      return errorResponse(USER_ERROR.INVALID_INPUT);
    }

    const result = await userRepository.editUserIntro({
      id,
      intro: parsedBody.data.intro,
    });

    if (!result?.username) {
      return errorResponse(USER_ERROR.UPDATE_FAILED);
    }

    return data(result, { status: 200 });
  },
);
