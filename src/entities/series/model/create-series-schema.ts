import { z } from 'zod';
import { IMAGE_UPLOAD } from '~/shared/constants';
import { seriesTitleSchema } from './series-title-schema';

export const seriesThumbnailUrlSchema = z
  .string()
  .regex(IMAGE_UPLOAD.URL_PATTERN)
  .nullable()
  .optional();

export const createSeriesSchema = z.object({
  title: seriesTitleSchema,
  thumbnailUrl: seriesThumbnailUrlSchema,
});

export type CreateSeriesSchema = z.infer<typeof createSeriesSchema>;
