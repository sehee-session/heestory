import { SERIES_ERROR } from '~/entities/series';
import { COMMON_ERROR } from '~/shared/constants';
import type { ErrorInfo } from '../http/error-response.server';
import type { createSeriesRepository } from './repository.server';

type SeriesRepository = Pick<
  ReturnType<typeof createSeriesRepository>,
  'getSeriesOwner'
>;

export const getOwnedSeries = async (
  repository: SeriesRepository,
  { id, userId }: { id: string; userId: string },
) => {
  const series = await repository.getSeriesOwner(id);

  if (!series) {
    return { ok: false, error: SERIES_ERROR.NOT_FOUND as ErrorInfo } as const;
  }

  if (series.user_key !== userId) {
    return { ok: false, error: COMMON_ERROR.FORBIDDEN as ErrorInfo } as const;
  }

  return { ok: true, series } as const;
};
