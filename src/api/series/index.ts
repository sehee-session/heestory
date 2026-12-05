import { data } from 'react-router';
import { createSeriesSchema, SERIES_ERROR } from '~/entities/series';
import { requireAuth } from '~/server/auth/require-auth.server';
import { errorResponse } from '~/server/http/error-response.server';
import { methodHandlers } from '~/server/http/method-handlers.server';
import { createSeriesRepository } from '~/server/series/repository.server';
import { createSessionRepository } from '~/server/supabase/repository.server';
import type { Route } from './+types/index';

export const action = methodHandlers({
  POST: async ({ request, context }: Route.ActionArgs) => {
    requireAuth(request, context);

    const seriesRepository = await createSessionRepository(
      context,
      createSeriesRepository,
    );

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return errorResponse(SERIES_ERROR.INVALID_INPUT);
    }

    const parsed = createSeriesSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse(SERIES_ERROR.INVALID_INPUT);
    }

    const result = await seriesRepository.createSeries(parsed.data);

    if (!result?.id) {
      return errorResponse(SERIES_ERROR.CREATE_FAILED);
    }

    return data({ success: true, seriesId: result.id });
  },
});
