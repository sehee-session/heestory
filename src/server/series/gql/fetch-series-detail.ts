import { gql } from 'graphql-request';

export const FETCH_SERIES_DETAIL_GQL = gql`
  query GetSeriesDetail($id: UUID!) {
    seriesCollection(first: 1, filter: { id: { eq: $id } }) {
      edges {
        node {
          id
          user_key
          title
          thumbnail_url

          user_profiles {
            id
            username
            avatar_url
          }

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
