import { COMMON_ERROR } from '~/shared/constants';
import { errorResponse } from './error-response.server';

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
