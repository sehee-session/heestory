import { useMutation } from '@tanstack/react-query';
import { SERIES_TOAST_MESSAGE } from '../constants/series-toast-message';
import { fetcher } from '~/shared/api';
import { API_PATHS } from '~/shared/constants';
import type { UpdateSeriesSchema } from '../model/update-series-schema';

export const useEditSeries = () =>
  useMutation<{ seriesId: string }, Error, UpdateSeriesSchema & { id: string }>(
    {
      meta: {
        toast: {
          loading: SERIES_TOAST_MESSAGE.EDIT_LOADING,
          success: SERIES_TOAST_MESSAGE.EDIT_SUCCESS,
        },
      },
      mutationFn: async ({ id, ...input }) =>
        fetcher.patch<{ seriesId: string }>(API_PATHS.SERIES.DETAIL(id), input),
    },
  );
