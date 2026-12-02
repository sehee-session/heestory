import { COMMON_ERROR } from '~/shared/constants';
import { errorResponse } from './error-response.server';

// 허용하지 않은 메서드면 405 Response를, 허용하면 null을 돌려준다.
export const checkMethod = (request: Request, allowed: readonly string[]) =>
  allowed.includes(request.method)
    ? null
    : errorResponse(COMMON_ERROR.METHOD_NOT_ALLOWED, {
        headers: { Allow: allowed.join(', ') },
      });
