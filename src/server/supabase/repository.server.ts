import type { RouterContextProvider } from 'react-router';
import type { RepositoryConfig } from './graphql.server';
import { COMMON_ERROR } from '~/shared/constants';
import { cloudflareContext } from '../cloudflare/context.server';
import { supabaseContext } from './context.server';
import { errorResponse } from '../http/error-response.server';

type Context = Readonly<RouterContextProvider>;
type CreateRepository<T> = (config: RepositoryConfig) => T;

const getBaseConfig = (context: Context) => {
  const { env } = context.get(cloudflareContext);

  return { url: env.SUPABASE_URL, apiKey: env.SUPABASE_PUBLISHABLE_KEY };
};

export const createPublicRepository = <T>(
  context: Context,
  createRepository: CreateRepository<T>,
) => createRepository(getBaseConfig(context));

export const createSessionRepository = async <T>(
  context: Context,
  createRepository: CreateRepository<T>,
) => {
  const supabase = context.get(supabaseContext);

  if (!supabase) {
    throw errorResponse(COMMON_ERROR.CONTEXT_NOT_FOUND);
  }

  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error || !session) {
    throw errorResponse(COMMON_ERROR.SESSION_NOT_FOUND);
  }

  return createRepository({
    ...getBaseConfig(context),
    accessToken: session.access_token,
  });
};
