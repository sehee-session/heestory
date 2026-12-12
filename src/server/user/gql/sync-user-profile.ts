import { gql } from 'graphql-request';

export const SYNC_USER_PROFILE_GQL = gql`
  mutation SyncUserProfile {
    sync_user_profile {
      id
      username
      avatar_url
      updated_at
    }
  }
`;
