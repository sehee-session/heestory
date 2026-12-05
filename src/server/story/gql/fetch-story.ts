import { gql } from 'graphql-request';

export const FETCH_STORY_GQL = gql`
  query GetStory($id: UUID!) {
    storiesCollection(first: 1, filter: { id: { eq: $id } }) {
      edges {
        node {
          id
          title
          summary
          content

          user_key
          thumbnail_url
          series_id

          user_profiles {
            id
            username
            avatar_url
            intro
          }

          created_at
          updated_at
        }
      }
    }
  }
`;
