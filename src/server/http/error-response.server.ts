export type ErrorInfo = { status: number; message: string };

// API 에러 응답은 모두 `{ error: string }` 형태로 돌려준다 (프론트 fetcher가 이 형태를 읽는다).
// Response라서 return과 throw 모두 쓸 수 있다.
export const errorResponse = (error: ErrorInfo, init?: ResponseInit) =>
  Response.json({ error: error.message }, { ...init, status: error.status });
