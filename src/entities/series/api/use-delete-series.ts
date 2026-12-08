import { useMutation } from '@tanstack/react-query';
import { fetcher } from '~/shared/api';
import { API_PATHS } from '~/shared/constants';

export const useDeleteSeries = () =>
  useMutation<{ seriesId: string }, Error, { id: string }>({
    mutationFn: async ({ id }) =>
      fetcher.delete<{ seriesId: string }>(API_PATHS.SERIES.DETAIL(id)),
  });
