import { z } from 'zod';
import { thumbnailUrlSchema } from '~/shared/lib';
import { seriesTitleSchema } from './series-title-schema';

export const createSeriesSchema = z.object({
  title: seriesTitleSchema,
  thumbnailUrl: thumbnailUrlSchema,
});

export type CreateSeriesSchema = z.infer<typeof createSeriesSchema>;
