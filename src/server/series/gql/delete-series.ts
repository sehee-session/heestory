import { gql } from 'graphql-request';

export const DELETE_SERIES_GQL = gql`
  mutation DeleteSeries($id: UUID!) {
    deleteFromseriesCollection(filter: { id: { eq: $id } }, atMost: 1) {
      records {
        id
      }
    }
  }
`;
