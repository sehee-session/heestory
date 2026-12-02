import { gql } from 'graphql-request';

export const DELETE_STORY_GQL = gql`
  mutation DeleteStory($id: UUID!) {
    deleteFromstoriesCollection(filter: { id: { eq: $id } }, atMost: 1) {
      records {
        id
      }
    }
  }
`;
