import { SERIES_ERROR } from '~/entities/series';
import { COMMON_ERROR } from '~/shared/constants';
import type { ErrorInfo } from '../http/error-response.server';
import type { createSeriesRepository } from './repository.server';

type SeriesRepository = Pick<
  ReturnType<typeof createSeriesRepository>,
  'getSeriesById'
>;

// 시리즈가 있는지, 로그인 사용자의 것인지 확인한다
export const getOwnedSeries = async (
  repository: SeriesRepository,
  { id, userId }: { id: string; userId: string },
) => {
  const series = await repository.getSeriesById(id);

  if (!series) {
    return { ok: false, error: SERIES_ERROR.NOT_FOUND as ErrorInfo } as const;
  }

  if (series.user_key !== userId) {
    return { ok: false, error: COMMON_ERROR.FORBIDDEN as ErrorInfo } as const;
  }

  return { ok: true, series } as const;
};
