import { createRepository } from '~/shared/api';
import type {
  CreateSeriesSchema,
  SeriesDetailResponse,
  SeriesResponse,
  SeriesSummaryResponse,
  UpdateSeriesSchema,
} from '~/entities/series';
import { CREATE_SERIES_GQL } from './gql/create-series';
import { DELETE_SERIES_GQL } from './gql/delete-series';
import { FETCH_SERIES_DETAIL_GQL } from './gql/fetch-series-detail';
import { FETCH_SERIES_IMAGE_URLS_GQL } from './gql/fetch-series-image-urls';
import { FETCH_SERIES_LIST_GQL } from './gql/fetch-series-list';
import { FETCH_SERIES_OPTIONS_GQL } from './gql/fetch-series-options';
import { FETCH_SERIES_OWNER_GQL } from './gql/fetch-series-owner';
import { FETCH_SERIES_STORY_IDS_GQL } from './gql/fetch-series-story-ids';
import { FETCH_SERIES_SUMMARIES_GQL } from './gql/fetch-series-summaries';
import { REORDER_SERIES_STORIES_GQL } from './gql/reorder-series-stories';
import { UPDATE_SERIES_GQL } from './gql/update-series';

type SeriesCollection = {
  seriesCollection: { edges: { node: SeriesResponse }[] } | null;
};

export const createSeriesRepository = createRepository((request) => ({
  getSeriesOwner: async (id: string) => {
    const result = await request<{
      seriesCollection: {
        edges: { node: Pick<SeriesResponse, 'id' | 'user_key'> }[];
      } | null;
    }>(FETCH_SERIES_OWNER_GQL, { id });

    return result.seriesCollection?.edges?.at(0)?.node;
  },

  getSeriesStoryIds: async (id: string) => {
    const result = await request<{
      seriesCollection: {
        edges: {
          node: {
            storiesCollection: { edges: { node: { id: string } }[] } | null;
          };
        }[];
      } | null;
    }>(FETCH_SERIES_STORY_IDS_GQL, { id });

    return (
      result.seriesCollection?.edges
        ?.at(0)
        ?.node.storiesCollection?.edges.map(({ node }) => node.id) ?? []
    );
  },

  getSeriesDetail: async (id: string) => {
    const result = await request<{
      seriesCollection: { edges: { node: SeriesDetailResponse }[] } | null;
    }>(FETCH_SERIES_DETAIL_GQL, { id });

    return result.seriesCollection?.edges.at(0)?.node;
  },

  getSeriesList: async (userKey: string) => {
    const result = await request<SeriesCollection>(FETCH_SERIES_LIST_GQL, {
      userKey,
    });

    return result.seriesCollection?.edges.map(({ node }) => node) ?? [];
  },

  getSeriesOptions: async (userKey: string) => {
    const result = await request<{
      seriesCollection: {
        edges: { node: Pick<SeriesResponse, 'id' | 'title'> }[];
      } | null;
    }>(FETCH_SERIES_OPTIONS_GQL, { userKey });

    return result.seriesCollection?.edges.map(({ node }) => node) ?? [];
  },

  getSeriesSummaries: async (userKey: string) => {
    const result = await request<{
      seriesCollection: { edges: { node: SeriesSummaryResponse }[] } | null;
    }>(FETCH_SERIES_SUMMARIES_GQL, { userKey });

    return result.seriesCollection?.edges.map(({ node }) => node) ?? [];
  },

  getSeriesImageUrls: async ({
    first = 100,
    after = null,
  }: {
    first?: number;
    after?: string | null;
  } = {}) => {
    const result = await request<{
      seriesCollection: {
        edges: { node: Pick<SeriesResponse, 'thumbnail_url'> }[];
        pageInfo: { endCursor: string | null; hasNextPage: boolean };
      };
    }>(FETCH_SERIES_IMAGE_URLS_GQL, { first, after });

    return {
      series: result.seriesCollection.edges.map(({ node }) => node),
      nextCursor: result.seriesCollection.pageInfo.endCursor,
      hasNextPage: result.seriesCollection.pageInfo.hasNextPage,
    };
  },

  createSeries: async ({ title, thumbnailUrl }: CreateSeriesSchema) => {
    const result = await request<{
      insertIntoseriesCollection: { records: SeriesResponse[] };
    }>(CREATE_SERIES_GQL, { title, thumbnailUrl: thumbnailUrl ?? null });

    return result.insertIntoseriesCollection.records.at(0) ?? null;
  },

  updateSeries: async ({
    id,
    title,
    thumbnailUrl,
  }: UpdateSeriesSchema & { id: string }) => {
    const set = {
      ...(title !== undefined && { title }),
      ...(thumbnailUrl !== undefined && { thumbnail_url: thumbnailUrl }),
    };

    const result = await request<{
      updateseriesCollection: { records: SeriesResponse[] };
    }>(UPDATE_SERIES_GQL, { id, set });

    return result.updateseriesCollection.records.at(0) ?? null;
  },

  deleteSeries: async (id: string) => {
    const result = await request<{
      deleteFromseriesCollection: { records: Pick<SeriesResponse, 'id'>[] };
    }>(DELETE_SERIES_GQL, { id });

    return result.deleteFromseriesCollection.records.at(0) ?? null;
  },

  reorderSeriesStories: async ({
    seriesId,
    storyIds,
  }: {
    seriesId: string;
    storyIds: string[];
  }) => {
    const result = await request<{
      reorder_series_stories: {
        edges: { node: { id: string; series_order: number } }[];
      };
    }>(REORDER_SERIES_STORIES_GQL, { seriesId, storyIds });

    return result.reorder_series_stories.edges.map(({ node }) => node);
  },
}));
