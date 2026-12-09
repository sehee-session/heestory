import { useMutation } from '@tanstack/react-query';
import { fetcher } from '~/shared/api';
import { API_PATHS } from '~/shared/constants';
import type { UpdateSeriesSchema } from '../model/update-series-schema';

export const useEditSeries = () =>
  useMutation<{ seriesId: string }, Error, UpdateSeriesSchema & { id: string }>(
    {
      mutationFn: async ({ id, ...input }) =>
        fetcher.patch<{ seriesId: string }>(API_PATHS.SERIES.DETAIL(id), input),
    },
  );
