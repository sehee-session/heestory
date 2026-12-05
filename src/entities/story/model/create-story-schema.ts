import { z } from 'zod';
import { thumbnailUrlSchema } from '~/shared/lib';

export const createStorySchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  thumbnailUrl: thumbnailUrlSchema,
});

export type CreateStorySchema = z.infer<typeof createStorySchema>;
