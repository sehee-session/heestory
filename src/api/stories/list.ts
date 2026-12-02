import { data } from 'react-router';
import { createStoryRepository } from '~/server/story/repository.server';
import { createPublicRepository } from '~/server/supabase/repository.server';
import type { Route } from './+types/list';
import { handleApiError } from '~/server/http/handle-api-error.server';

export const loader = handleApiError(
  async ({ request, context }: Route.LoaderArgs) => {
    const url = new URL(request.url);
    const requestedFirst = Number(url.searchParams.get('first') ?? 10);
    const first =
      Number.isInteger(requestedFirst) && requestedFirst >= 1
        ? Math.min(requestedFirst, 12)
        : 10;
    const after = url.searchParams.get('after');
    const userKey = url.searchParams.get('user_key');

    const storyRepository = createPublicRepository(
      context,
      createStoryRepository,
    );

    const result = await storyRepository.getStoryList({
      first,
      after,
      userKey,
    });

    return data(result);
  },
);
