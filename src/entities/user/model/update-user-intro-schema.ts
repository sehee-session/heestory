import { z } from 'zod';

export const USER_INTRO_MAX_LENGTH = 500;

export const updateUserIntroSchema = z.object({
  intro: z.string().max(USER_INTRO_MAX_LENGTH),
});

export type UpdateUserIntroSchema = z.infer<typeof updateUserIntroSchema>;
