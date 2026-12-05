import { gql } from 'graphql-request';

export const CREATE_SERIES_GQL = gql`
  mutation CreateSeries($title: String!, $thumbnailUrl: String) {
    insertIntoseriesCollection(
      objects: [{ title: $title, thumbnail_url: $thumbnailUrl }]
    ) {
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
