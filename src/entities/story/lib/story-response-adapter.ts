import type { Story, StoryListItem, StorySeries } from '../model/entity';
import type {
  StoryListItemResponse,
  StoryResponse,
  StorySeriesResponse,
} from '../model/response';

const storySeriesAdapter = (
  storyId: string,
  seriesResponse: StorySeriesResponse | null | undefined,
): StorySeries | null => {
  if (!seriesResponse) return null;

  const stories = (seriesResponse.storiesCollection?.edges ?? []).map(
    ({ node }, index) => ({
      id: node.id,
      title: node.title,
      number: index + 1,
    }),
  );
  const index = stories.findIndex(({ id }) => id === storyId);

  if (index === -1) return null;

  return {
    id: seriesResponse.id,
    title: seriesResponse.title,
    thumbnailUrl: seriesResponse.thumbnail_url,
    number: index + 1,
    total: stories.length,
    prev: stories[index - 1] ?? null,
    next: stories[index + 1] ?? null,
  };
};

export const storyListItemAdapter = (
  storyResponse: StoryListItemResponse | null,
): StoryListItem => {
  return {
    id: storyResponse?.id ?? '',
    thumbnailUrl: storyResponse?.thumbnail_url ?? null,
    title: storyResponse?.title ?? '',
    summary: storyResponse?.summary ?? '',
    seriesId: storyResponse?.series_id ?? null,
    series: storySeriesAdapter(storyResponse?.id ?? '', storyResponse?.series),
    userKey: storyResponse?.user_key ?? '',
    userProfiles: storyResponse?.user_profiles
      ? {
          id: storyResponse.user_profiles.id,
          username: storyResponse.user_profiles.username,
          avatarUrl: storyResponse.user_profiles.avatar_url,
          intro: storyResponse.user_profiles.intro,
        }
      : null,
    createdAt: storyResponse?.created_at
      ? new Date(storyResponse.created_at)
      : new Date(),
    updatedAt: storyResponse?.updated_at
      ? new Date(storyResponse.updated_at)
      : new Date(),
  };
};

export const storyResponseAdapter = (
  storyResponse: StoryResponse | null,
): Story => ({
  ...storyListItemAdapter(storyResponse),
  content: storyResponse?.content ?? '',
});
