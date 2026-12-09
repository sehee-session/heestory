import { describe, expect, it } from 'vitest';

import { signInSchema } from './sign-in-schema';

describe('signInSchema', () => {
  it('returnTo 문자열을 받는다', () => {
    expect(signInSchema.parse({ returnTo: '/stories/new' })).toEqual({
      returnTo: '/stories/new',
    });
  });

  it('returnTo가 없으면 실패한다', () => {
    expect(signInSchema.safeParse({}).success).toBe(false);
  });
});
