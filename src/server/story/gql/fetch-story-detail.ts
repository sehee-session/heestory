import { gql } from 'graphql-request';

export const FETCH_STORY_DETAIL_GQL = gql`
  query GetStoryDetail($id: UUID!) {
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

          series {
            id
            title
            thumbnail_url

            storiesCollection(
              orderBy: [
                { series_order: AscNullsLast }
                { created_at: AscNullsLast }
              ]
            ) {
              edges {
                node {
                  id
                  title
                }
              }
            }
          }

          created_at
          updated_at
        }
      }
    }
  }
`;
