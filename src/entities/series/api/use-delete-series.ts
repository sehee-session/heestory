import { useMutation } from '@tanstack/react-query';
import { SERIES_TOAST_MESSAGE } from '../constants/series-toast-message';
import { fetcher } from '~/shared/api';
import { API_PATHS } from '~/shared/constants';

export const useDeleteSeries = () =>
  useMutation<{ seriesId: string }, Error, { id: string }>({
    meta: {
      toast: {
        loading: SERIES_TOAST_MESSAGE.DELETE_LOADING,
        success: SERIES_TOAST_MESSAGE.DELETE_SUCCESS,
      },
    },
    mutationFn: async ({ id }) =>
      fetcher.delete<{ seriesId: string }>(API_PATHS.SERIES.DETAIL(id)),
  });
