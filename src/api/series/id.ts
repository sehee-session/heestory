import { data } from 'react-router';
import { SERIES_ERROR, updateSeriesSchema } from '~/entities/series';
import { errorResponse } from '~/server/http/error-response.server';
import { methodHandlers } from '~/server/http/method-handlers.server';
import { requireOwnedSeries } from '~/server/series/require-owned-series.server';
import type { Route } from './+types/id';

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

    const parsed = updateSeriesSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse(SERIES_ERROR.INVALID_INPUT);
    }

    const result = await owned.seriesRepository.updateSeries({
      ...parsed.data,
      id: owned.id,
    });

    if (!result?.id) {
      return errorResponse(SERIES_ERROR.UPDATE_FAILED);
    }

    return data({ success: true, seriesId: result.id });
  },

  DELETE: async (args: Route.ActionArgs) => {
    const owned = await requireOwnedSeries(args);

    if (!owned.ok) {
      return owned.response;
    }

    const result = await owned.seriesRepository.deleteSeries(owned.id);

    if (!result?.id) {
      return errorResponse(SERIES_ERROR.DELETE_FAILED);
    }

    return data({ success: true, seriesId: result.id });
  },
});
