import { gql } from 'graphql-request';

export const FETCH_SERIES_IMAGE_URLS_GQL = gql`
  query GetSeriesImageUrls($first: Int!, $after: Cursor) {
    seriesCollection(
      first: $first
      after: $after
      orderBy: [{ id: AscNullsLast }]
    ) {
      edges {
        node {
          thumbnail_url
        }
      }
      pageInfo {
        endCursor
        hasNextPage
      }
    }
  }
`;
