import { data } from 'react-router';
import { STORY_ERROR, updateStorySchema } from '~/entities/story';
import { createStoryRepository } from '~/server/story/repository.server';
import { requireAuth } from '~/server/auth/require-auth.server';
import { COMMON_ERROR } from '~/shared/constants';
import { cloudflareContext } from '~/server/cloudflare/context.server';
import { supabaseContext } from '~/server/supabase/context.server';
import type { Route } from './+types/id';

export const action = async ({
  request,
  context,
  params,
}: Route.ActionArgs) => {
  const { id } = params;

  if (!id) {
    return data(
      { error: STORY_ERROR.ID_REQUIRED.message },
      { status: STORY_ERROR.ID_REQUIRED.status },
    );
  }

  if (!['PATCH', 'DELETE'].includes(request.method)) {
    return data(
      { error: COMMON_ERROR.METHOD_NOT_ALLOWED.message },
      {
        status: COMMON_ERROR.METHOD_NOT_ALLOWED.status,
        headers: { Allow: 'PATCH, DELETE' },
      },
    );
  }

  const authUser = requireAuth(request, context);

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

  const { env } = context.get(cloudflareContext);

  const storyRepository = createStoryRepository({
    url: env.SUPABASE_URL,
    apiKey: env.SUPABASE_PUBLISHABLE_KEY,
    accessToken: session.access_token,
  });

  // 수정·삭제 전에 글이 있는지, 내 글인지 확인해서 404/403으로 구분한다
  const story = await storyRepository.getStoryById(id);

  if (!story) {
    return data(
      { error: STORY_ERROR.NOT_FOUND.message },
      { status: STORY_ERROR.NOT_FOUND.status },
    );
  }

  if (story.user_key !== authUser.id) {
    return data(
      { error: COMMON_ERROR.FORBIDDEN.message },
      { status: COMMON_ERROR.FORBIDDEN.status },
    );
  }

  if (request.method === 'DELETE') {
    const result = await storyRepository.deleteStory(id);

    if (!result?.id) {
      return data(
        { error: STORY_ERROR.DELETE_FAILED.message },
        { status: STORY_ERROR.DELETE_FAILED.status },
      );
    }

    return data({ success: true, storyId: result.id });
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

  const parsed = updateStorySchema.safeParse(body);

  if (!parsed.success) {
    return data(
      { error: STORY_ERROR.INVALID_INPUT.message },
      { status: STORY_ERROR.INVALID_INPUT.status },
    );
  }

  // body의 id·userKey는 믿지 않고, 확인을 마친 주소의 id와 로그인 사용자로 수정한다
  const result = await storyRepository.updateStory({
    ...parsed.data,
    id,
    userKey: authUser.id,
  });

  if (!result?.id) {
    return data(
      { error: STORY_ERROR.UPDATE_FAILED.message },
      { status: STORY_ERROR.UPDATE_FAILED.status },
    );
  }

  return data({ success: true, storyId: result.id });
};
