import { useMutation } from '@tanstack/react-query';
import { SERIES_TOAST_MESSAGE } from '../constants/series-toast-message';
import type { ReorderSeriesSchema } from '../model/reorder-series-schema';
import { fetcher } from '~/shared/api';
import { API_PATHS } from '~/shared/constants';

export const useReorderSeries = () =>
  useMutation<
    { seriesId: string },
    Error,
    ReorderSeriesSchema & { id: string }
  >({
    meta: {
      toast: {
        loading: SERIES_TOAST_MESSAGE.REORDER_LOADING,
        success: SERIES_TOAST_MESSAGE.REORDER_SUCCESS,
      },
    },
    mutationFn: async ({ id, storyIds }) =>
      fetcher.patch<{ seriesId: string }>(API_PATHS.SERIES.ORDER(id), {
        storyIds,
      }),
  });
