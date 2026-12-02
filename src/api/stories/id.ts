import { data } from 'react-router';
import { STORY_ERROR, updateStorySchema } from '~/entities/story';
import { createStoryRepository } from '~/server/story/repository.server';
import { getOwnedStory } from '~/server/story/service.server';
import { requireAuth } from '~/server/auth/require-auth.server';
import { createSessionRepository } from '~/server/supabase/repository.server';
import type { Route } from './+types/id';
import { errorResponse } from '~/server/http/error-response.server';
import { checkMethod } from '~/server/http/method.server';
import { handleApiError } from '~/server/http/handle-api-error.server';

export const action = handleApiError(
  async ({ request, context, params }: Route.ActionArgs) => {
    const { id } = params;

    if (!id) {
      return errorResponse(STORY_ERROR.ID_REQUIRED);
    }

    const methodError = checkMethod(request, ['PATCH', 'DELETE']);

    if (methodError) {
      return methodError;
    }

    const authUser = requireAuth(request, context);

    const storyRepository = await createSessionRepository(
      context,
      createStoryRepository,
    );

    // 수정·삭제 전에 글이 있는지, 내 글인지 확인해서 404/403으로 구분한다
    const owned = await getOwnedStory(storyRepository, {
      id,
      userId: authUser.id,
    });

    if (!owned.ok) {
      return errorResponse(owned.error);
    }

    if (request.method === 'DELETE') {
      const result = await storyRepository.deleteStory(id);

      if (!result?.id) {
        return errorResponse(STORY_ERROR.DELETE_FAILED);
      }

      return data({ success: true, storyId: result.id });
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return errorResponse(STORY_ERROR.INVALID_INPUT);
    }

    const parsed = updateStorySchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse(STORY_ERROR.INVALID_INPUT);
    }

    // body의 id·userKey는 믿지 않고, 확인을 마친 주소의 id와 로그인 사용자로 수정한다
    const result = await storyRepository.updateStory({
      ...parsed.data,
      id,
      userKey: authUser.id,
    });

    if (!result?.id) {
      return errorResponse(STORY_ERROR.UPDATE_FAILED);
    }

    return data({ success: true, storyId: result.id });
  },
);
