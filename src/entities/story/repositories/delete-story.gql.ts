import { gql } from 'graphql-request';

export const DELETE_STORY = gql`
  mutation DeleteStory($id: UUID!) {
    deleteFromStoriesCollection(filter: { id: { eq: $id } }, atMost: 1) {
      records {
        id
      }
    }
  }
`;
