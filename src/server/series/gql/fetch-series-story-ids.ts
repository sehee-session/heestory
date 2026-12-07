import { gql } from 'graphql-request';

export const FETCH_SERIES_STORY_IDS_GQL = gql`
  query GetSeriesStoryIds($id: UUID!) {
    seriesCollection(first: 1, filter: { id: { eq: $id } }) {
      edges {
        node {
          storiesCollection {
            edges {
              node {
                id
              }
            }
          }
        }
      }
    }
  }
`;
