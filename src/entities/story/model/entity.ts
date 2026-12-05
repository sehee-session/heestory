export type StoryAuthor = {
  username: string;
  avatarUrl: string | null;
  id: string;
  intro?: string | null;
};

export type Story = {
  id: string;
  thumbnailUrl: string | null;
  title: string;
  summary: string;
  content: string;

  seriesId: string | null;

  userKey: string;
  userProfiles: StoryAuthor | null;

  createdAt: Date;
  updatedAt: Date;
};
