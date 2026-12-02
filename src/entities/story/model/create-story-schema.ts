import { z } from 'zod';
import { thumbnailUrlSchema } from './thumbnail-url-schema';

export const createStorySchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  thumbnailUrl: thumbnailUrlSchema,
});

export type CreateStorySchema = z.infer<typeof createStorySchema>;
