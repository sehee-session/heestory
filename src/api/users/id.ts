import { data } from 'react-router';
import { updateUserIntroSchema, USER_ERROR } from '~/entities/user';
import { createUserRepository } from '~/server/user/repository.server';
import { requireApiAuth } from '~/server/auth/require-api-auth.server';
import { COMMON_ERROR } from '~/shared/constants';
import { createSessionRepository } from '~/server/supabase/repository.server';
import { errorResponse } from '~/server/http/error-response.server';
import { methodHandlers } from '~/server/http/method-handlers.server';
import type { Route } from './+types/id';

export const action = methodHandlers({
  PATCH: async ({ params, request, context }: Route.ActionArgs) => {
    const authUser = requireApiAuth(context);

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
});
