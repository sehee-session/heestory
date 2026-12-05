import type { RouterContextProvider } from 'react-router';
import { SERIES_ERROR } from '~/entities/series';
import { requireAuth } from '~/server/auth/require-auth.server';
import { errorResponse } from '~/server/http/error-response.server';
import { createSessionRepository } from '~/server/supabase/repository.server';
import { createSeriesRepository } from './repository.server';
import { getOwnedSeries } from './service.server';

type RequireOwnedSeriesArgs = {
  request: Request;
  context: Readonly<RouterContextProvider>;
  params: { id?: string };
};

// 수정·삭제·순서 저장 공통: 로그인 사용자의 시리즈인지 확인하고 repository를 넘긴다
export const requireOwnedSeries = async ({
  request,
  context,
  params,
}: RequireOwnedSeriesArgs) => {
  const { id } = params;

  if (!id) {
    return {
      ok: false,
      response: errorResponse(SERIES_ERROR.ID_REQUIRED),
    } as const;
  }

  const authUser = requireAuth(request, context);

  const seriesRepository = await createSessionRepository(
    context,
    createSeriesRepository,
  );

  const owned = await getOwnedSeries(seriesRepository, {
    id,
    userId: authUser.id,
  });

  if (!owned.ok) {
    return { ok: false, response: errorResponse(owned.error) } as const;
  }

  return {
    ok: true,
    id,
    series: owned.series,
    seriesRepository,
  } as const;
};

// 글을 시리즈에 넣기 전: 시리즈가 있고 로그인 사용자의 것인지 확인한다. 문제가 없으면 null
export const checkSeriesForStory = async (
  context: Readonly<RouterContextProvider>,
  { seriesId, userId }: { seriesId: string; userId: string },
) => {
  const seriesRepository = await createSessionRepository(
    context,
    createSeriesRepository,
  );

  const owned = await getOwnedSeries(seriesRepository, {
    id: seriesId,
    userId,
  });

  return owned.ok ? null : errorResponse(owned.error);
};
