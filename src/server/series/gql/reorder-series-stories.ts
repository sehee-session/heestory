import { gql } from 'graphql-request';

// supabase/sql/0002-series.sql의 reorder_series_stories 함수를 부른다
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
