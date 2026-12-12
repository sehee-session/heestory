import { useInfiniteQuery } from '@tanstack/react-query';
import { fetcher } from '~/shared/api';
import { API_PATHS } from '~/shared/constants';
import { storyListItemAdapter } from '../lib/story-response-adapter';
import { storyQueryKeys } from '../model/query-keys';
import type { StoryListItemResponse } from '../model/response';

const PAGE_SIZE = 10;

export const useStoryListQuery = ({ userKey }: { userKey?: string }) =>
  useInfiniteQuery({
    queryKey: storyQueryKeys.lists(userKey),
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams({
        first: String(PAGE_SIZE),
      });

      if (pageParam) {
        params.set('after', pageParam);
      }

      if (userKey) {
        params.set('user_key', userKey);
      }

      return fetcher.get<{
        stories: StoryListItemResponse[];
        nextCursor: string | null;
        hasNextPage: boolean;
      }>(API_PATHS.STORY.LIST(), params);
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) =>
      lastPage.hasNextPage && lastPage.nextCursor
        ? lastPage.nextCursor
        : undefined,
    select: (data) => ({
      pages: data.pages.map((page) => ({
        ...page,
        stories: page.stories.map(storyListItemAdapter),
      })),
      pageParams: data.pageParams,
    }),
  });
