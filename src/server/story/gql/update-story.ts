import { gql } from 'graphql-request';

// set은 바꿀 컬럼만 담는다. thumbnail_url이 빠져 있으면 기존 썸네일을 그대로 둔다.
export const UPDATE_STORY_GQL = gql`
  mutation UpdateStory($id: UUID!, $userKey: UUID!, $set: storiesUpdateInput!) {
    updatestoriesCollection(
      filter: { id: { eq: $id }, user_key: { eq: $userKey } }
      set: $set
    ) {
      records {
        id
        user_key
        title
        summary
        thumbnail_url
        content
        created_at
        updated_at
      }
    }
  }
`;
