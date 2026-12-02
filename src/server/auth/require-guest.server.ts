import type { RouterContextProvider } from 'react-router';
import { redirect } from 'react-router';
import { getSafeReturnTo } from '~/shared/lib/safe-return-to';
import { authUserContext } from './context.server';

export const requireGuest = (
  request: Request,
  context: Readonly<RouterContextProvider>,
) => {
  const user = context.get(authUserContext);

  if (user) {
    const url = new URL(request.url);
    const returnTo = getSafeReturnTo(url.searchParams.get('returnTo'));

    throw redirect(returnTo ?? '/');
  }
};
