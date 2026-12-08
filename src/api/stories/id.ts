import { data } from 'react-router';
import { STORY_ERROR, updateStorySchema } from '~/entities/story';
import { createStoryRepository } from '~/server/story/repository.server';
import { getOwnedStory } from '~/server/story/service.server';
import { checkSeriesForStory } from '~/server/series/require-owned-series.server';
import { getSeriesSaveError } from '~/server/series/series-save-error.server';
import { requireAuth } from '~/server/auth/require-auth.server';
import { createSessionRepository } from '~/server/supabase/repository.server';
import { isUuid } from '~/shared/lib';
import { errorResponse } from '~/server/http/error-response.server';
import { methodHandlers } from '~/server/http/method-handlers.server';
import type { Route } from './+types/id';

const requireOwnedStory = async ({
  request,
  context,
  params,
}: Route.ActionArgs) => {
  const { id } = params;

  if (!id) {
    return {
      ok: false,
      response: errorResponse(STORY_ERROR.ID_REQUIRED),
    } as const;
  }

  const authUser = requireAuth(request, context);

  if (!isUuid(id)) {
    return {
      ok: false,
      response: errorResponse(STORY_ERROR.NOT_FOUND),
    } as const;
  }

  const storyRepository = await createSessionRepository(
    context,
    createStoryRepository,
  );

  const owned = await getOwnedStory(storyRepository, {
    id,
    userId: authUser.id,
  });

  if (!owned.ok) {
    return { ok: false, response: errorResponse(owned.error) } as const;
  }

  return { ok: true, id, authUser, storyRepository } as const;
};

export const action = methodHandlers({
  PATCH: async (args: Route.ActionArgs) => {
    const owned = await requireOwnedStory(args);

    if (!owned.ok) {
      return owned.response;
    }

    const { id, authUser, storyRepository } = owned;

    let body: unknown;

    try {
      body = await args.request.json();
    } catch {
      return errorResponse(STORY_ERROR.INVALID_INPUT);
    }

    const parsed = updateStorySchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse(STORY_ERROR.INVALID_INPUT);
    }

    if (parsed.data.seriesId) {
      const seriesError = await checkSeriesForStory(args.context, {
        seriesId: parsed.data.seriesId,
        userId: authUser.id,
      });

      if (seriesError) {
        return seriesError;
      }
    }

    let result;

    try {
      result = await storyRepository.updateStory({
        ...parsed.data,
        id,
        userKey: authUser.id,
      });
    } catch (error) {
      const seriesError = getSeriesSaveError(error);

      if (!seriesError) {
        throw error;
      }

      return errorResponse(seriesError);
    }

    if (!result?.id) {
      return errorResponse(STORY_ERROR.UPDATE_FAILED);
    }

    return data({ success: true, storyId: result.id });
  },

  DELETE: async (args: Route.ActionArgs) => {
    const owned = await requireOwnedStory(args);

    if (!owned.ok) {
      return owned.response;
    }

    const result = await owned.storyRepository.deleteStory(owned.id);

    if (!result?.id) {
      return errorResponse(STORY_ERROR.DELETE_FAILED);
    }

    return data({ success: true, storyId: result.id });
  },
});
