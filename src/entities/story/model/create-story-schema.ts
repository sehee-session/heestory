import { z } from 'zod';
import { thumbnailUrlSchema } from '~/shared/lib';

export const STORY_TITLE_MAX_LENGTH = 100;
export const STORY_CONTENT_MAX_LENGTH = 50000;

export const createStorySchema = z.object({
  title: z.string().min(1).max(STORY_TITLE_MAX_LENGTH),
  content: z.string().min(1).max(STORY_CONTENT_MAX_LENGTH),
  thumbnailUrl: thumbnailUrlSchema,
  seriesId: z.uuid().nullable().optional(),
});

export type CreateStorySchema = z.infer<typeof createStorySchema>;
