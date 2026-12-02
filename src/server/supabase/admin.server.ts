import { createClient } from '@supabase/supabase-js';
import type { RouterContextProvider } from 'react-router';
import { cloudflareContext } from '../cloudflare/context.server';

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
