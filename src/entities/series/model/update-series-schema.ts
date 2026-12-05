import { z } from 'zod';
import { thumbnailUrlSchema } from '~/shared/lib';
import { seriesTitleSchema } from './series-title-schema';

export const updateSeriesSchema = z
  .object({
    title: seriesTitleSchema.optional(),
    thumbnailUrl: thumbnailUrlSchema,
  })
  .refine(
    ({ title, thumbnailUrl }) =>
      title !== undefined || thumbnailUrl !== undefined,
  );

export type UpdateSeriesSchema = z.infer<typeof updateSeriesSchema>;
