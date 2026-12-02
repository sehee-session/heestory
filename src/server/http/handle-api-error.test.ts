// @vitest-environment node
import { redirect } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import { handleApiError } from './handle-api-error.server';

describe('handleApiError', () => {
  it('handler 결과를 그대로 돌려준다', async () => {
    const handler = handleApiError(async (n: number) => n * 2);

    await expect(handler(2)).resolves.toBe(4);
  });

  it('예상하지 못한 예외는 500 { error } 응답으로 바꾼다', async () => {
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    const handler = handleApiError(async () => {
      throw new Error('GraphQL Error');
    });

    const response = (await handler(undefined)) as Response;

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      error: '서버에서 문제가 발생했습니다. 잠시 후 다시 시도해주세요.',
    });
    expect(consoleError).toHaveBeenCalled();
  });

  it('throw된 Response(redirect 등)는 그대로 다시 throw한다', async () => {
    const thrown = redirect('/sign-in');
    const handler = handleApiError(async () => {
      throw thrown;
    });

    await expect(handler(undefined)).rejects.toBe(thrown);
  });
});
