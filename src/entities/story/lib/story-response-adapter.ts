import type { Story } from '../model/entity';
import type { StoryResponse } from '../model/response';

export const storyResponseAdapter = (
  storyResponse: StoryResponse | null,
): Story => {
  return {
    id: storyResponse?.id ?? '',
    thumbnailUrl: storyResponse?.thumbnail_url ?? null,
    title: storyResponse?.title ?? '',
    summary: storyResponse?.summary ?? '',
    content: storyResponse?.content ?? '',
    seriesId: storyResponse?.series_id ?? null,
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
