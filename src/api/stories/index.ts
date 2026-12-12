import { data } from 'react-router';
import { createStorySchema, STORY_ERROR } from '~/entities/story';
import { createStoryRepository } from '~/server/story/repository.server';
import { checkSeriesForStory } from '~/server/series/require-owned-series.server';
import { getSeriesSaveError } from '~/server/series/series-save-error.server';
import { requireApiAuth } from '~/server/auth/require-api-auth.server';
import { createSessionRepository } from '~/server/supabase/repository.server';
import { errorResponse } from '~/server/http/error-response.server';
import { methodHandlers } from '~/server/http/method-handlers.server';
import type { Route } from './+types/index';

export const action = methodHandlers({
  POST: async ({ request, context }: Route.ActionArgs) => {
    const authUser = requireApiAuth(context);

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

    if (parsed.data.seriesId) {
      const seriesError = await checkSeriesForStory(context, {
        seriesId: parsed.data.seriesId,
        userId: authUser.id,
      });

      if (seriesError) {
        return seriesError;
      }
    }

    let result;

    try {
      result = await storyRepository.createStory(parsed.data);
    } catch (error) {
      const seriesError = getSeriesSaveError(error);

      if (!seriesError) {
        throw error;
      }

      return errorResponse(seriesError);
    }

    if (!result?.id) {
      return errorResponse(STORY_ERROR.CREATE_FAILED);
    }

    return data({ success: true, storyId: result.id });
  },
});
