import { gql } from 'graphql-request';

export const CREATE_STORY_GQL = gql`
  mutation CreateStory(
    $title: String!
    $content: String!
    $thumbnailUrl: String
    $seriesId: UUID
  ) {
    insertIntostoriesCollection(
      objects: [
        {
          title: $title
          content: $content
          thumbnail_url: $thumbnailUrl
          series_id: $seriesId
        }
      ]
    ) {
      records {
        id
        user_key
        title
        summary
        thumbnail_url
        content
        series_id
        series_order
        created_at
        updated_at
      }
    }
  }
`;
