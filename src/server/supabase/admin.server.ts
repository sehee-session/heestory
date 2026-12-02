import { createClient } from '@supabase/supabase-js';
import type { RouterContextProvider } from 'react-router';
import { cloudflareContext } from '../cloudflare/context.server';

// secret key를 쓰는 관리자 클라이언트. RLS를 무시하므로 꼭 필요한 곳(회원 탈퇴 등)에서만 쓴다.
// secret key를 읽는 곳은 이 파일 하나로 둔다.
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
