import { gql } from 'graphql-request';

export const FETCH_STORY_IMAGE_URLS_GQL = gql`
  query GetStoryImageUrls($first: Int!, $after: Cursor) {
    storiesCollection(
      first: $first
      after: $after
      orderBy: [{ id: AscNullsLast }]
    ) {
      edges {
        node {
          thumbnail_url
          content
        }
      }
      pageInfo {
        endCursor
        hasNextPage
      }
    }
  }
`;
