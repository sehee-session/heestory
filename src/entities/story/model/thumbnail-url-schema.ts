import { z } from 'zod';
import { IMAGE_UPLOAD } from '~/shared/constants';

export const thumbnailUrlSchema = z
  .string()
  .regex(IMAGE_UPLOAD.URL_PATTERN)
  .nullable()
  .optional();
