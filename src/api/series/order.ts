import { data } from 'react-router';
import { reorderSeriesSchema, SERIES_ERROR } from '~/entities/series';
import { errorResponse } from '~/server/http/error-response.server';
import { methodHandlers } from '~/server/http/method-handlers.server';
import { requireOwnedSeries } from '~/server/series/require-owned-series.server';
import type { Route } from './+types/order';

const isSameStorySet = (storyIds: string[], seriesStoryIds: string[]) => {
  const expected = new Set(seriesStoryIds);

  return (
    storyIds.length === expected.size &&
    storyIds.every((id) => expected.has(id))
  );
};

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
    const seriesStoryIds = (owned.series.storiesCollection?.edges ?? []).map(
      ({ node }) => node.id,
    );

    if (!isSameStorySet(storyIds, seriesStoryIds)) {
      return errorResponse(SERIES_ERROR.INVALID_INPUT);
    }

    const result = await owned.seriesRepository.reorderSeriesStories({
      seriesId: owned.id,
      storyIds,
    });

    if (result.length !== storyIds.length) {
      return errorResponse(SERIES_ERROR.REORDER_FAILED);
    }

    return data({ success: true, seriesId: owned.id });
  },
});
