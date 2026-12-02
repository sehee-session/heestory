// 로그인 사용자. 서버 미들웨어가 만들어 root loader로 내려주고, 프론트와 서버가 같이 쓴다.
export type AuthUser = {
  id: string;
  email: string | null;
  user_metadata: {
    user_name?: string;
    avatar_url?: string;
    [key: string]: unknown;
  };
};
