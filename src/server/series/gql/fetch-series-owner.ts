import { gql } from 'graphql-request';

export const FETCH_SERIES_OWNER_GQL = gql`
  query GetSeriesOwner($id: UUID!) {
    seriesCollection(first: 1, filter: { id: { eq: $id } }) {
      edges {
        node {
          id
          user_key
        }
      }
    }
  }
`;
