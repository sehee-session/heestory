import { z } from 'zod';
import { seriesThumbnailUrlSchema } from './create-series-schema';
import { seriesTitleSchema } from './series-title-schema';

export const updateSeriesSchema = z
  .object({
    title: seriesTitleSchema.optional(),
    thumbnailUrl: seriesThumbnailUrlSchema,
  })
  .refine(
    ({ title, thumbnailUrl }) =>
      title !== undefined || thumbnailUrl !== undefined,
  );

export type UpdateSeriesSchema = z.infer<typeof updateSeriesSchema>;
