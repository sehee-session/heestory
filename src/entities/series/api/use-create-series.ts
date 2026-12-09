import { useMutation } from '@tanstack/react-query';
import { fetcher } from '~/shared/api';
import { API_PATHS } from '~/shared/constants';
import type { CreateSeriesSchema } from '../model/create-series-schema';

export const useCreateSeries = () =>
  useMutation<{ seriesId: string }, Error, CreateSeriesSchema>({
    mutationFn: async (input) =>
      fetcher.post<{ seriesId: string }>(API_PATHS.SERIES.BASE, input),
  });
