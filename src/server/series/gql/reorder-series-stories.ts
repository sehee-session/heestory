import { gql } from 'graphql-request';

export const REORDER_SERIES_STORIES_GQL = gql`
  mutation ReorderSeriesStories($seriesId: UUID!, $storyIds: [UUID]!) {
    reorder_series_stories(p_series_id: $seriesId, p_story_ids: $storyIds) {
      edges {
        node {
          id
          series_order
        }
      }
    }
  }
`;
