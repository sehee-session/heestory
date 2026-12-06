import type {
  Series,
  SeriesDetail,
  SeriesStory,
  SeriesSummary,
} from '../model/entity';
import type {
  SeriesDetailResponse,
  SeriesResponse,
  SeriesSummaryResponse,
} from '../model/response';

const seriesStoriesAdapter = (
  storiesCollection: SeriesResponse['storiesCollection'],
): SeriesStory[] =>
  (storiesCollection?.edges ?? []).map(({ node }) => ({
    id: node.id,
    title: node.title,
    summary: node.summary,
    thumbnailUrl: node.thumbnail_url,
    seriesOrder: node.series_order,
    createdAt: new Date(node.created_at),
  }));

export const seriesResponseAdapter = (response: SeriesResponse): Series => ({
  id: response.id,
  userKey: response.user_key,
  title: response.title,
  thumbnailUrl: response.thumbnail_url,
  stories: seriesStoriesAdapter(response.storiesCollection),
  createdAt: new Date(response.created_at),
  updatedAt: new Date(response.updated_at),
});

export const seriesSummaryResponseAdapter = (
  response: SeriesSummaryResponse,
): SeriesSummary => ({
  id: response.id,
  title: response.title,
  thumbnailUrl: response.thumbnail_url,
  storyCount: response.storiesCollection?.totalCount ?? 0,
});

export const seriesDetailResponseAdapter = (
  response: SeriesDetailResponse,
): SeriesDetail => ({
  id: response.id,
  userKey: response.user_key,
  title: response.title,
  thumbnailUrl: response.thumbnail_url,
  author: response.user_profiles && {
    id: response.user_profiles.id,
    username: response.user_profiles.username,
    avatarUrl: response.user_profiles.avatar_url,
  },
  stories: seriesStoriesAdapter(response.storiesCollection),
});
