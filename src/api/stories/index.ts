import { data } from 'react-router';
import { createStorySchema, STORY_ERROR } from '~/entities/story';
import { createStoryRepository } from '~/server/story/repository.server';
import { requireAuth } from '~/server/auth/require-auth.server';
import { COMMON_ERROR } from '~/shared/constants';
import { createSessionRepository } from '~/server/supabase/repository.server';
import type { Route } from './+types/index';

export const action = async ({ request, context }: Route.ActionArgs) => {
  if (request.method !== 'POST') {
    return data(
      { error: COMMON_ERROR.METHOD_NOT_ALLOWED.message },
      {
        status: COMMON_ERROR.METHOD_NOT_ALLOWED.status,
        headers: { Allow: 'POST' },
      },
    );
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
    return data(
      { error: STORY_ERROR.INVALID_INPUT.message },
      { status: STORY_ERROR.INVALID_INPUT.status },
    );
  }

  const parsed = createStorySchema.safeParse(body);

  if (!parsed.success) {
    return data(
      { error: STORY_ERROR.INVALID_INPUT.message },
      { status: STORY_ERROR.INVALID_INPUT.status },
    );
  }

  const result = await storyRepository.createStory(parsed.data);

  if (!result?.id) {
    return data(
      { error: STORY_ERROR.CREATE_FAILED.message },
      { status: STORY_ERROR.CREATE_FAILED.status },
    );
  }

  return data({ success: true, storyId: result.id });
};
