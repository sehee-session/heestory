type StoryAuthorResponse = {
  id: string;
  username: string;
  avatar_url: string | null;
  intro: string | null;
};

export type StorySeriesResponse = {
  id: string;
  title: string;
  thumbnail_url: string | null;
  storiesCollection: {
    edges: { node: { id: string; title: string } }[];
  } | null;
};

export type StoryResponse = {
  id: string;
  thumbnail_url: string | null;
  title: string;
  summary: string;
  content: string;

  series_id?: string | null;
  series?: StorySeriesResponse | null;

  user_key: string;
  user_profiles: StoryAuthorResponse | null;

  created_at: string;
  updated_at: string;
};

export type StoryListItemResponse = Omit<StoryResponse, 'content'>;
