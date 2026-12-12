import { createRepository } from '../supabase/graphql.server';
import type {
  CreateStorySchema,
  StoryListItemResponse,
  StoryResponse,
  UpdateStorySchema,
} from '~/entities/story';
import { CREATE_STORY_GQL } from './gql/create-story';
import { DELETE_STORY_GQL } from './gql/delete-story';
import { FETCH_STORY_GQL } from './gql/fetch-story';
import { FETCH_STORY_DETAIL_GQL } from './gql/fetch-story-detail';
import { FETCH_STORY_IMAGE_URLS_GQL } from './gql/fetch-story-image-urls';
import { FETCH_STORY_LIST_GQL } from './gql/fetch-story-list';
import { UPDATE_STORY_GQL } from './gql/update-story';

export const createStoryRepository = createRepository((request) => ({
  getStoryById: async (id?: string) => {
    const result = await request<{
      storiesCollection: { edges: { node: StoryResponse }[] } | null;
    }>(FETCH_STORY_GQL, { id });

    return result.storiesCollection?.edges?.at(0)?.node;
  },

  getStoryDetail: async (id: string) => {
    const result = await request<{
      storiesCollection: { edges: { node: StoryResponse }[] } | null;
    }>(FETCH_STORY_DETAIL_GQL, { id });

    return result.storiesCollection?.edges?.at(0)?.node;
  },

  getStoryList: async ({
    first = 10,
    after = null,
    userKey,
  }: {
    first?: number;
    after?: string | null;
    userKey?: string | null;
  }) => {
    const result = await request<{
      storiesCollection: {
        edges: { node: StoryListItemResponse }[];
        pageInfo: { endCursor: string | null; hasNextPage: boolean };
      };
    }>(FETCH_STORY_LIST_GQL, {
      first,
      after,
      filter: userKey ? { user_key: { eq: userKey } } : null,
    });

    return {
      stories: result.storiesCollection.edges.map(({ node }) => node),
      nextCursor: result.storiesCollection.pageInfo.endCursor,
      hasNextPage: result.storiesCollection.pageInfo.hasNextPage,
    };
  },

  getStoryImageUrls: async ({
    first = 100,
    after = null,
  }: {
    first?: number;
    after?: string | null;
  } = {}) => {
    const result = await request<{
      storiesCollection: {
        edges: {
          node: Pick<StoryResponse, 'thumbnail_url' | 'content'>;
        }[];
        pageInfo: { endCursor: string | null; hasNextPage: boolean };
      };
    }>(FETCH_STORY_IMAGE_URLS_GQL, { first, after });

    return {
      stories: result.storiesCollection.edges.map(({ node }) => node),
      nextCursor: result.storiesCollection.pageInfo.endCursor,
      hasNextPage: result.storiesCollection.pageInfo.hasNextPage,
    };
  },

  createStory: async ({
    title,
    content,
    thumbnailUrl,
    seriesId,
  }: CreateStorySchema) => {
    const result = await request<{
      insertIntostoriesCollection: { records: StoryResponse[] };
    }>(CREATE_STORY_GQL, {
      title,
      content,
      thumbnailUrl: thumbnailUrl ?? null,
      seriesId: seriesId ?? null,
    });

    return result.insertIntostoriesCollection.records[0];
  },

  updateStory: async ({
    id,
    title,
    content,
    thumbnailUrl,
    seriesId,
    userKey,
  }: UpdateStorySchema) => {
    const set = {
      title,
      content,
      ...(thumbnailUrl !== undefined && { thumbnail_url: thumbnailUrl }),
      ...(seriesId !== undefined && { series_id: seriesId }),
    };

    const result = await request<{
      updatestoriesCollection: { records: StoryResponse[] };
    }>(UPDATE_STORY_GQL, { id, userKey, set });

    return result.updatestoriesCollection.records[0] ?? null;
  },
  deleteStory: async (id: string) => {
    const result = await request<{
      deleteFromstoriesCollection: { records: StoryResponse[] };
    }>(DELETE_STORY_GQL, { id });

    return result.deleteFromstoriesCollection.records[0] ?? null;
  },
}));
