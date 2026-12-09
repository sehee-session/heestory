import { gql } from 'graphql-request';

export const FETCH_SERIES_OPTIONS_GQL = gql`
  query GetSeriesOptions($userKey: UUID!) {
    seriesCollection(
      filter: { user_key: { eq: $userKey } }
      orderBy: [{ created_at: DescNullsLast }, { id: DescNullsLast }]
    ) {
      edges {
        node {
          id
          title
        }
      }
    }
  }
`;
