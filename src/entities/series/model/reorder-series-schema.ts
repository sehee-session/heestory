import { z } from 'zod';

export const reorderSeriesSchema = z.object({
  storyIds: z
    .array(z.uuid())
    .min(1)
    .refine((ids) => new Set(ids).size === ids.length),
});

export type ReorderSeriesSchema = z.infer<typeof reorderSeriesSchema>;
