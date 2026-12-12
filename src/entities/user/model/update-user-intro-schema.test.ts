import { describe, expect, it } from 'vitest';

import {
  USER_INTRO_MAX_LENGTH,
  updateUserIntroSchema,
} from './update-user-intro-schema';

describe('updateUserIntroSchema', () => {
  it('빈 문자열도 허용한다 (자기소개 지우기)', () => {
    expect(updateUserIntroSchema.parse({ intro: '' })).toEqual({ intro: '' });
  });

  it(`${USER_INTRO_MAX_LENGTH}자까지만 허용한다`, () => {
    const intro = 'a'.repeat(USER_INTRO_MAX_LENGTH);

    expect(updateUserIntroSchema.safeParse({ intro }).success).toBe(true);
    expect(
      updateUserIntroSchema.safeParse({ intro: `${intro}a` }).success,
    ).toBe(false);
  });

  it('intro가 문자열이 아니면 실패한다', () => {
    expect(updateUserIntroSchema.safeParse({ intro: 1 }).success).toBe(false);
    expect(updateUserIntroSchema.safeParse({}).success).toBe(false);
  });
});
