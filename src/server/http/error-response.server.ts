export type ErrorInfo = { status: number; message: string };

export const errorResponse = (error: ErrorInfo, init?: ResponseInit) =>
  Response.json({ error: error.message }, { ...init, status: error.status });
