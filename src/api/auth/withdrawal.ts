import { createClient } from '@supabase/supabase-js';
import { data } from 'react-router';
import { AUTH_ERROR } from '~/entities/auth';
import { COMMON_ERROR } from '~/shared/constants';
import { cloudflareContext } from '~/server/cloudflare/context.server';
import { supabaseContext } from '~/server/supabase/context.server';
import type { Route } from './+types/withdrawal';
import { errorResponse } from '~/server/http/error-response.server';

export const action = async ({ request, context }: Route.ActionArgs) => {
  if (request.method !== 'DELETE') {
    return errorResponse(COMMON_ERROR.METHOD_NOT_ALLOWED, {
      headers: { Allow: 'DELETE' },
    });
  }

  const supabase = context.get(supabaseContext);

  if (!supabase) {
    return errorResponse(COMMON_ERROR.CONTEXT_NOT_FOUND);
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return errorResponse(COMMON_ERROR.UNAUTHORIZED);
  }

  const { env } = context.get(cloudflareContext);

  const supabaseAdmin = createClient(
    env.SUPABASE_URL,
    env.SUPABASE_SECRET_KEY,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );

  const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(
    user.id,
  );

  if (deleteError) {
    console.error(deleteError.message, deleteError.code);

    return errorResponse(AUTH_ERROR.WITHDRAWAL_FAILED);
  }

  // 계정은 이미 삭제됐으므로 로그아웃(세션 쿠키 정리)이 실패해도 탈퇴는 성공으로 응답한다.
  const { error: signOutError } = await supabase.auth.signOut({
    scope: 'local',
  });

  if (signOutError) {
    console.error('Failed to sign out after withdrawal:', signOutError.message);
  }

  return data({});
};
