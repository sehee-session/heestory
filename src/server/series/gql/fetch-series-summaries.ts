import { gql } from 'graphql-request';

export const FETCH_SERIES_SUMMARIES_GQL = gql`
  query GetSeriesSummaries($userKey: UUID!) {
    seriesCollection(
      filter: { user_key: { eq: $userKey } }
      orderBy: [{ created_at: DescNullsLast }, { id: DescNullsLast }]
    ) {
      edges {
        node {
          id
          title
          thumbnail_url
          storiesCollection {
            totalCount
          }
        }
      }
    }
  }
`;
