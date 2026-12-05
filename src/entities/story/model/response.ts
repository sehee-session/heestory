export type StoryAuthorResponse = {
  id: string;
  username: string;
  avatar_url: string | null;
  intro: string | null;
};

export type StoryResponse = {
  id: string;
  thumbnail_url: string | null;
  title: string;
  summary: string;
  content: string;

  // 상세 쿼리만 가져온다 (목록 쿼리에는 없음)
  series_id?: string | null;

  user_key: string;
  user_profiles: StoryAuthorResponse | null;

  created_at: string;
  updated_at: string;
};
