// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { checkMethod } from './method.server';

const request = (method: string) =>
  new Request('https://heestory.test/api', { method });

describe('checkMethod', () => {
  it('허용한 메서드면 null을 돌려준다', () => {
    expect(checkMethod(request('PATCH'), ['PATCH', 'DELETE'])).toBeNull();
  });

  it('허용하지 않은 메서드면 405와 Allow 헤더를 돌려준다', async () => {
    const response = checkMethod(request('PUT'), ['PATCH', 'DELETE']);

    expect(response?.status).toBe(405);
    expect(response?.headers.get('Allow')).toBe('PATCH, DELETE');
    expect(await response?.json()).toEqual({
      error: '허용되지 않은 요청 방식입니다.',
    });
  });
});
