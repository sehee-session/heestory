import { gql } from 'graphql-request';

export const FETCH_SERIES_LIST_GQL = gql`
  query GetSeriesList($userKey: UUID!) {
    seriesCollection(
      filter: { user_key: { eq: $userKey } }
      orderBy: [{ created_at: DescNullsLast }, { id: DescNullsLast }]
    ) {
      edges {
        node {
          id
          user_key
          title
          thumbnail_url
          created_at
          updated_at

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
                summary
                thumbnail_url
                series_order
                created_at
              }
            }
          }
        }
      }
    }
  }
`;
