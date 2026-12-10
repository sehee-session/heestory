import { useMutation } from '@tanstack/react-query';
import { SERIES_TOAST_MESSAGE } from '../constants/series-toast-message';
import { fetcher } from '~/shared/api';
import { API_PATHS } from '~/shared/constants';
import type { CreateSeriesSchema } from '../model/create-series-schema';

export const useCreateSeries = () =>
  useMutation<{ seriesId: string }, Error, CreateSeriesSchema>({
    mutationFn: async (input) =>
      fetcher.post<{ seriesId: string }>(API_PATHS.SERIES.BASE, input),
    meta: {
      toast: {
        loading: SERIES_TOAST_MESSAGE.CREATE_LOADING,
        success: SERIES_TOAST_MESSAGE.CREATE_SUCCESS,
      },
    },
  });
