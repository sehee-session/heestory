import { createClient } from '@supabase/supabase-js';
import type { RouterContextProvider } from 'react-router';
import type { RepositoryConfig } from './graphql.server';
import { cloudflareContext } from '../cloudflare/context.server';

type AdminEnv = Pick<Env, 'SUPABASE_URL' | 'SUPABASE_SECRET_KEY'>;

export const createAdminRepository = <T>(
  env: AdminEnv,
  createRepository: (config: RepositoryConfig) => T,
) =>
  createRepository({ url: env.SUPABASE_URL, apiKey: env.SUPABASE_SECRET_KEY });

export const createSupabaseAdminClient = (
  context: Readonly<RouterContextProvider>,
) => {
  const { env } = context.get(cloudflareContext);

  return createClient(env.SUPABASE_URL, env.SUPABASE_SECRET_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
};
