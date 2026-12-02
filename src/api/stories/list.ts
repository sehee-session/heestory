import { data } from 'react-router';
import { createStoryRepository } from '~/server/story/repository.server';
import { cloudflareContext } from '~/server/cloudflare/context.server';
import type { Route } from './+types/list';

export const loader = async ({ request, context }: Route.LoaderArgs) => {
  const url = new URL(request.url);
  const requestedFirst = Number(url.searchParams.get('first') ?? 10);
  const first =
    Number.isInteger(requestedFirst) && requestedFirst >= 1
      ? Math.min(requestedFirst, 12)
      : 10;
  const after = url.searchParams.get('after');
  const userKey = url.searchParams.get('user_key');

  const { env } = context.get(cloudflareContext);

  const storyRepository = createStoryRepository({
    url: env.SUPABASE_URL,
    apiKey: env.SUPABASE_PUBLISHABLE_KEY,
  });

  const result = await storyRepository.getStoryList({ first, after, userKey });

  return data(result);
};
