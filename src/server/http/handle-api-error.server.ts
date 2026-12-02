import { COMMON_ERROR } from '~/shared/constants';
import { errorResponse } from './error-response.server';

// API 라우트의 loader/action을 감싸서, 예상하지 못한 예외(GraphQL 요청 실패 등)를
// 처리되지 않은 500 대신 `{ error }` 형태의 500 응답으로 돌려준다.
// throw된 Response(redirect, errorResponse)는 의도한 응답이므로 그대로 다시 throw한다.
export const handleApiError =
  <Args, Result>(handler: (args: Args) => Promise<Result>) =>
  async (args: Args) => {
    try {
      return await handler(args);
    } catch (error) {
      if (error instanceof Response) {
        throw error;
      }

      console.error('Unhandled API error:', error);

      return errorResponse(COMMON_ERROR.INTERNAL_SERVER_ERROR);
    }
  };
