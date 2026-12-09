import { useRouteLoaderData } from 'react-router';
import { PATHS } from '~/shared/constants';
import type { AuthRootData } from './auth-user';

export const useAuth = () => {
  const rootData = useRouteLoaderData<AuthRootData>('root');
  const user = rootData?.user ?? null;

  return {
    user,
    isAuthenticated: Boolean(user),
    getTo: (authenticatedPath: string) =>
      user ? authenticatedPath : PATHS.AUTH.SIGN_IN,
  };
};
