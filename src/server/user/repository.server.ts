import { createRepository } from '../supabase/graphql.server';
import type { UserResponse } from '~/entities/user';
import { FETCH_USER_GQL } from './gql/fetch-user';
import { SYNC_USER_PROFILE_GQL } from './gql/sync-user-profile';
import { UPDATE_USER_INTRO_GQL } from './gql/update-user-intro';

export const createUserRepository = createRepository((request) => ({
  syncUserProfile: async (params: {
    username: string | null;
    avatarUrl: string | null;
  }) => {
    await request<{
      sync_user_profile: {
        id: string;
        username: string | null;
        avatar_url: string | null;
        updated_at: string;
      };
    }>(SYNC_USER_PROFILE_GQL, params);
  },
  fetchUser: async (username: string) => {
    const result = await request<{
      user_profilesCollection: {
        edges: { node: UserResponse }[];
      } | null;
    }>(FETCH_USER_GQL, { filter: { username: { eq: username } } });

    return result.user_profilesCollection?.edges?.at(0)?.node;
  },
  editUserIntro: async (params: { intro: string; id: string }) => {
    const result = await request<{
      updateuser_profilesCollection: {
        records: { username: string }[];
      };
    }>(UPDATE_USER_INTRO_GQL, {
      userId: params.id,
      intro: params.intro,
    });
    return result.updateuser_profilesCollection.records?.at(0);
  },
}));
