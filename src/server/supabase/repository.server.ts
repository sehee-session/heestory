import type { RouterContextProvider } from 'react-router';
import type { RepositoryConfig } from '~/shared/api';
import { COMMON_ERROR } from '~/shared/constants';
import { cloudflareContext } from '../cloudflare/context.server';
import { supabaseContext } from './context.server';

type Context = Readonly<RouterContextProvider>;
type CreateRepository<T> = (config: RepositoryConfig) => T;

const getBaseConfig = (context: Context) => {
  const { env } = context.get(cloudflareContext);

  return { url: env.SUPABASE_URL, apiKey: env.SUPABASE_PUBLISHABLE_KEY };
};

// 비로그인으로 조회하는 repository. 공개 데이터만 읽을 수 있다.
export const createPublicRepository = <T>(
  context: Context,
  createRepository: CreateRepository<T>,
) => createRepository(getBaseConfig(context));

// 로그인 사용자의 access token을 붙인 repository. Supabase RLS가 이 사용자로 적용된다.
// 세션을 확인할 수 없으면 에러 Response를 throw한다 (resource route는 그대로 응답으로 돌려준다).
export const createSessionRepository = async <T>(
  context: Context,
  createRepository: CreateRepository<T>,
) => {
  const supabase = context.get(supabaseContext);

  if (!supabase) {
    throw Response.json(
      { error: COMMON_ERROR.CONTEXT_NOT_FOUND.message },
      { status: COMMON_ERROR.CONTEXT_NOT_FOUND.status },
    );
  }

  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error || !session) {
    throw Response.json(
      { error: COMMON_ERROR.SESSION_NOT_FOUND.message },
      { status: COMMON_ERROR.SESSION_NOT_FOUND.status },
    );
  }

  return createRepository({
    ...getBaseConfig(context),
    accessToken: session.access_token,
  });
};
