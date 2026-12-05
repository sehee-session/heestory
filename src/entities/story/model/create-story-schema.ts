import { z } from 'zod';
import { thumbnailUrlSchema } from '~/shared/lib';

export const createStorySchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  thumbnailUrl: thumbnailUrlSchema,
  // 시리즈 id: 넣기 / null: 빼기 / 안 보냄: 그대로
  seriesId: z.uuid().nullable().optional(),
});

export type CreateStorySchema = z.infer<typeof createStorySchema>;
