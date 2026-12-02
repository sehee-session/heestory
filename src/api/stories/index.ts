import { data } from 'react-router';
import { createStorySchema, STORY_ERROR } from '~/entities/story';
import { createStoryRepository } from '~/server/story/repository.server';
import { requireAuth } from '~/server/auth/require-auth.server';
import { COMMON_ERROR } from '~/shared/constants';
import { cloudflareContext } from '~/server/cloudflare/context.server';
import { supabaseContext } from '~/server/supabase/context.server';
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

  const supabase = context.get(supabaseContext);

  if (!supabase) {
    return data(
      { error: COMMON_ERROR.CONTEXT_NOT_FOUND.message },
      { status: COMMON_ERROR.CONTEXT_NOT_FOUND.status },
    );
  }

  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error || !session) {
    return data(
      { error: COMMON_ERROR.SESSION_NOT_FOUND.message },
      { status: COMMON_ERROR.SESSION_NOT_FOUND.status },
    );
  }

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

  const { env } = context.get(cloudflareContext);

  const storyRepository = createStoryRepository({
    url: env.SUPABASE_URL,
    apiKey: env.SUPABASE_PUBLISHABLE_KEY,
    accessToken: session.access_token,
  });

  const result = await storyRepository.createStory(parsed.data);

  if (!result?.id) {
    return data(
      { error: STORY_ERROR.CREATE_FAILED.message },
      { status: STORY_ERROR.CREATE_FAILED.status },
    );
  }

  return data({ success: true, storyId: result.id });
};
