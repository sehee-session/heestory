import { COMMON_ERROR } from '~/shared/constants';
import { errorResponse } from './error-response.server';

export const checkMethod = (request: Request, allowed: readonly string[]) =>
  allowed.includes(request.method)
    ? null
    : errorResponse(COMMON_ERROR.METHOD_NOT_ALLOWED, {
        headers: { Allow: allowed.join(', ') },
      });
