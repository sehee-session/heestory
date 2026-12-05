import type { Series, SeriesSummary } from '../model/entity';
import type { SeriesResponse, SeriesSummaryResponse } from '../model/response';

export const seriesResponseAdapter = (response: SeriesResponse): Series => ({
  id: response.id,
  userKey: response.user_key,
  title: response.title,
  thumbnailUrl: response.thumbnail_url,
  stories: (response.storiesCollection?.edges ?? []).map(({ node }) => ({
    id: node.id,
    title: node.title,
    summary: node.summary,
    thumbnailUrl: node.thumbnail_url,
    seriesOrder: node.series_order,
    createdAt: new Date(node.created_at),
  })),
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
