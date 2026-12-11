type StoryAuthor = {
  username: string;
  avatarUrl: string | null;
  id: string;
  intro?: string | null;
};

type StorySeriesLink = {
  id: string;
  title: string;
  number: number;
};

export type StorySeries = {
  id: string;
  title: string;
  thumbnailUrl: string | null;
  number: number;
  total: number;
  prev: StorySeriesLink | null;
  next: StorySeriesLink | null;
};

export type Story = {
  id: string;
  thumbnailUrl: string | null;
  title: string;
  summary: string;
  content: string;

  seriesId: string | null;
  series: StorySeries | null;

  userKey: string;
  userProfiles: StoryAuthor | null;

  createdAt: Date;
  updatedAt: Date;
};

export type StoryListItem = Omit<Story, 'content'>;
