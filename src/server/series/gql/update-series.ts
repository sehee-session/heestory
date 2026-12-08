import { gql } from 'graphql-request';

export const UPDATE_SERIES_GQL = gql`
  mutation UpdateSeries($id: UUID!, $set: seriesUpdateInput!) {
    updateseriesCollection(filter: { id: { eq: $id } }, set: $set, atMost: 1) {
      records {
        id
        user_key
        title
        thumbnail_url
        created_at
        updated_at
      }
    }
  }
`;
