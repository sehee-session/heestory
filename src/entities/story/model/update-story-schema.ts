import { z } from 'zod';
import { thumbnailUrlSchema } from './thumbnail-url-schema';

export const updateStorySchema = z.object({
  id: z.uuid(),
  title: z.string().min(1),
  content: z.string().min(1),
  thumbnailUrl: thumbnailUrlSchema,
  userKey: z.uuid(),
});

export type UpdateStorySchema = z.infer<typeof updateStorySchema>;
