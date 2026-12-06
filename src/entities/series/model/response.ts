export type SeriesStoryResponse = {
  id: string;
  title: string;
  summary: string;
  thumbnail_url: string | null;
  series_order: number | null;
  created_at: string;
};

export type SeriesResponse = {
  id: string;
  user_key: string;
  title: string;
  thumbnail_url: string | null;
  created_at: string;
  updated_at: string;
  storiesCollection?: {
    edges: { node: SeriesStoryResponse }[];
  } | null;
};

export type SeriesDetailResponse = Pick<
  SeriesResponse,
  'id' | 'user_key' | 'title' | 'thumbnail_url' | 'storiesCollection'
> & {
  user_profiles: {
    id: string;
    username: string;
    avatar_url: string | null;
  } | null;
};

export type SeriesSummaryResponse = Pick<
  SeriesResponse,
  'id' | 'title' | 'thumbnail_url'
> & {
  storiesCollection: { totalCount: number } | null;
};
