import { data } from 'react-router';
import { createStorySchema, STORY_ERROR } from '~/entities/story';
import { createStoryRepository } from '~/server/story/repository.server';
import { requireAuth } from '~/server/auth/require-auth.server';
import { createSessionRepository } from '~/server/supabase/repository.server';
import type { Route } from './+types/index';
import { errorResponse } from '~/server/http/error-response.server';
import { checkMethod } from '~/server/http/method.server';
import { handleApiError } from '~/server/http/handle-api-error.server';

export const action = handleApiError(
  async ({ request, context }: Route.ActionArgs) => {
    const methodError = checkMethod(request, ['POST']);

    if (methodError) {
      return methodError;
    }

    requireAuth(request, context);

    const storyRepository = await createSessionRepository(
      context,
      createStoryRepository,
    );

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return errorResponse(STORY_ERROR.INVALID_INPUT);
    }

    const parsed = createStorySchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse(STORY_ERROR.INVALID_INPUT);
    }

    const result = await storyRepository.createStory(parsed.data);

    if (!result?.id) {
      return errorResponse(STORY_ERROR.CREATE_FAILED);
    }

    return data({ success: true, storyId: result.id });
  },
);
