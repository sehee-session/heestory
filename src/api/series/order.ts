import { data } from 'react-router';
import { reorderSeriesSchema, SERIES_ERROR } from '~/entities/series';
import { errorResponse } from '~/server/http/error-response.server';
import { methodHandlers } from '~/server/http/method-handlers.server';
import { requireOwnedSeries } from '~/server/series/require-owned-series.server';
import { getSeriesReorderError } from '~/server/series/series-save-error.server';
import type { Route } from './+types/order';

export const action = methodHandlers({
  PATCH: async (args: Route.ActionArgs) => {
    const owned = await requireOwnedSeries(args);

    if (!owned.ok) {
      return owned.response;
    }

    let body: unknown;

    try {
      body = await args.request.json();
    } catch {
      return errorResponse(SERIES_ERROR.INVALID_INPUT);
    }

    const parsed = reorderSeriesSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse(SERIES_ERROR.INVALID_INPUT);
    }

    const { storyIds } = parsed.data;

    let result;

    try {
      result = await owned.seriesRepository.reorderSeriesStories({
        seriesId: owned.id,
        storyIds,
      });
    } catch (error) {
      const reorderError = getSeriesReorderError(error);

      if (!reorderError) {
        throw error;
      }

      return errorResponse(reorderError);
    }

    if (result.length !== storyIds.length) {
      return errorResponse(SERIES_ERROR.REORDER_FAILED);
    }

    return data({ success: true, seriesId: owned.id });
  },
});
