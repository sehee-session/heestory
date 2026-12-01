import { describe, expect, it } from 'vitest';

import { updateUserIntroSchema } from './update-user-intro-schema';

describe('updateUserIntroSchema', () => {
  it('빈 문자열도 허용한다 (자기소개 지우기)', () => {
    expect(updateUserIntroSchema.parse({ intro: '' })).toEqual({ intro: '' });
  });

  it('intro가 문자열이 아니면 실패한다', () => {
    expect(updateUserIntroSchema.safeParse({ intro: 1 }).success).toBe(false);
    expect(updateUserIntroSchema.safeParse({}).success).toBe(false);
  });
});
