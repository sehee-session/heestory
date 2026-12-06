export type SeriesStory = {
  id: string;
  title: string;
  summary: string;
  thumbnailUrl: string | null;
  seriesOrder: number | null;
  createdAt: Date;
};

export type Series = {
  id: string;
  userKey: string;
  title: string;
  thumbnailUrl: string | null;
  stories: SeriesStory[];
  createdAt: Date;
  updatedAt: Date;
};

export type SeriesAuthor = {
  id: string;
  username: string;
  avatarUrl: string | null;
};

export type SeriesDetail = Pick<
  Series,
  'id' | 'userKey' | 'title' | 'thumbnailUrl' | 'stories'
> & {
  author: SeriesAuthor | null;
};

export type SeriesSummary = Pick<Series, 'id' | 'title' | 'thumbnailUrl'> & {
  storyCount: number;
};
