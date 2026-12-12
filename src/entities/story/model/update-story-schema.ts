import { z } from 'zod';
import { thumbnailUrlSchema } from '~/shared/lib';
import {
  STORY_CONTENT_MAX_LENGTH,
  STORY_TITLE_MAX_LENGTH,
} from './create-story-schema';

export const updateStorySchema = z.object({
  id: z.uuid(),
  title: z.string().min(1).max(STORY_TITLE_MAX_LENGTH),
  content: z.string().min(1).max(STORY_CONTENT_MAX_LENGTH),
  thumbnailUrl: thumbnailUrlSchema,
  seriesId: z.uuid().nullable().optional(),
  userKey: z.uuid(),
});

export type UpdateStorySchema = z.infer<typeof updateStorySchema>;
