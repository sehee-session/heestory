import { createCookie } from 'react-router';
import type { SavedColorMode } from '~/shared/constants';

export const colorModeCookie = createCookie('color-mode', {
  path: '/',
  sameSite: 'lax',
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
});

export const getColorMode = async (
  request: Request,
): Promise<SavedColorMode | null> => {
  const cookie = await colorModeCookie.parse(request.headers.get('Cookie'));

  if (cookie === 'white') return 'light';

  return cookie === 'dark' || cookie === 'light' ? cookie : null;
};
