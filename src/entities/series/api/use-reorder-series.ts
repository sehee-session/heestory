import { useMutation } from '@tanstack/react-query';
import { fetcher } from '~/shared/api';
import { API_PATHS } from '~/shared/constants';
import type { ReorderSeriesSchema } from '../model/reorder-series-schema';

export const useReorderSeries = () =>
  useMutation<
    { seriesId: string },
    Error,
    ReorderSeriesSchema & { id: string }
  >({
    mutationFn: async ({ id, storyIds }) =>
      fetcher.patch<{ seriesId: string }>(API_PATHS.SERIES.ORDER(id), {
        storyIds,
      }),
  });
