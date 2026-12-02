import { data } from 'react-router';
import { createStorySchema, STORY_ERROR } from '~/entities/story';
import { createStoryRepository } from '~/server/story/repository.server';
import { requireAuth } from '~/server/auth/require-auth.server';
import { COMMON_ERROR } from '~/shared/constants';
import { createSessionRepository } from '~/server/supabase/repository.server';
import { errorResponse } from '~/server/http/error-response.server';
import type { Route } from './+types/index';

export const action = async ({ request, context }: Route.ActionArgs) => {
  if (request.method !== 'POST') {
    return errorResponse(COMMON_ERROR.METHOD_NOT_ALLOWED, {
      headers: { Allow: 'POST' },
    });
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
};
