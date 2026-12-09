import type { RouterContextProvider } from 'react-router';
import { SERIES_ERROR } from '~/entities/series';
import { requireAuth } from '~/server/auth/require-auth.server';
import { errorResponse } from '~/server/http/error-response.server';
import { createSessionRepository } from '~/server/supabase/repository.server';
import { isUuid } from '~/shared/lib';
import { createSeriesRepository } from './repository.server';
import { getOwnedSeries } from './service.server';

type RequireOwnedSeriesArgs = {
  request: Request;
  context: Readonly<RouterContextProvider>;
  params: { id?: string };
};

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

  if (!isUuid(id)) {
    return {
      ok: false,
      response: errorResponse(SERIES_ERROR.NOT_FOUND),
    } as const;
  }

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
