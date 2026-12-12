import type { RouterContextProvider } from 'react-router';
import { errorResponse } from '~/server/http/error-response.server';
import { COMMON_ERROR } from '~/shared/constants';
import { authUserContext } from './context.server';

export const requireApiAuth = (context: Readonly<RouterContextProvider>) => {
  const user = context.get(authUserContext);

  if (!user) {
    throw errorResponse(COMMON_ERROR.UNAUTHORIZED);
  }

  return user;
};
