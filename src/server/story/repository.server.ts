import { createRepository } from '~/shared/api';
import type {
  CreateStorySchema,
  StoryResponse,
  UpdateStorySchema,
} from '~/entities/story';
import { CREATE_STORY_GQL } from './gql/create-story';
import { DELETE_STORY_GQL } from './gql/delete-story';
import { FETCH_STORY_GQL } from './gql/fetch-story';
import { FETCH_STORY_LIST_GQL } from './gql/fetch-story-list';
import { UPDATE_STORY_GQL } from './gql/update-story';

export const createStoryRepository = createRepository((request) => ({
  getStoryById: async (id?: string) => {
    const result = await request<{
      storiesCollection: { edges: { node: StoryResponse }[] } | null;
    }>(FETCH_STORY_GQL, { id });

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
        edges: { node: StoryResponse }[];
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

  createStory: async ({ title, content, thumbnailUrl }: CreateStorySchema) => {
    const result = await request<{
      insertIntostoriesCollection: { records: StoryResponse[] };
    }>(CREATE_STORY_GQL, {
      title,
      content,
      thumbnailUrl: thumbnailUrl ?? null,
    });

    return result.insertIntostoriesCollection.records[0];
  },

  updateStory: async ({
    id,
    title,
    content,
    thumbnailUrl,
    userKey,
  }: UpdateStorySchema) => {
    // thumbnailUrl이 undefined면 set에 넣지 않아서 기존 썸네일을 유지하고, null이면 지운다
    const set = {
      title,
      content,
      ...(thumbnailUrl !== undefined && { thumbnail_url: thumbnailUrl }),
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
