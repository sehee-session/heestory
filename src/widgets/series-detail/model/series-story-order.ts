export const SERIES_STORY_ORDER = { ASC: 'asc', DESC: 'desc' } as const;

export type SeriesStoryOrder =
  (typeof SERIES_STORY_ORDER)[keyof typeof SERIES_STORY_ORDER];
