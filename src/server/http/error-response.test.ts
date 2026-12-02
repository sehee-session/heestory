// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { errorResponse } from './error-response.server';

describe('errorResponse', () => {
  it('{ error } 형태와 상태 코드로 응답한다', async () => {
    const response = errorResponse({ status: 404, message: '없음' });

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: '없음' });
  });

  it('헤더를 함께 넣을 수 있다', () => {
    const response = errorResponse(
      { status: 405, message: '허용되지 않음' },
      { headers: { Allow: 'POST' } },
    );

    expect(response.headers.get('Allow')).toBe('POST');
  });
});
