// @vitest-environment node
import { redirect } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import { methodHandlers } from './method-handlers.server';

type Args = { request: Request; params: { id: string } };

const args = (method: string): Args => ({
  request: new Request('https://heestory.test/api', { method }),
  params: { id: 'story-1' },
});

describe('methodHandlers', () => {
  it('요청 메서드에 맞는 핸들러에 인자를 넘기고 결과를 그대로 돌려준다', async () => {
    const patch = vi.fn(async ({ params }: Args) => ({ updated: params.id }));
    const remove = vi.fn(async ({ params }: Args) => ({ deleted: params.id }));
    const action = methodHandlers({ PATCH: patch, DELETE: remove });

    const input = args('PATCH');

    await expect(action(input)).resolves.toEqual({ updated: 'story-1' });
    expect(patch).toHaveBeenCalledWith(input);
    expect(remove).not.toHaveBeenCalled();
  });

  it('같은 action에서 메서드마다 다른 핸들러로 보낸다', async () => {
    const action = methodHandlers({
      PATCH: async (_: Args) => 'patch',
      DELETE: async (_: Args) => 'delete',
    });

    await expect(action(args('PATCH'))).resolves.toBe('patch');
    await expect(action(args('DELETE'))).resolves.toBe('delete');
  });

  it('등록하지 않은 메서드면 핸들러를 부르지 않고 405와 Allow 헤더를 돌려준다', async () => {
    const patch = vi.fn(async (_: Args) => 'patch');
    const remove = vi.fn(async (_: Args) => 'delete');
    const action = methodHandlers({ PATCH: patch, DELETE: remove });

    const response = (await action(args('POST'))) as Response;

    expect(response.status).toBe(405);
    expect(response.headers.get('Allow')).toBe('PATCH, DELETE');
    expect(await response.json()).toEqual({
      error: '허용되지 않은 요청 방식입니다.',
    });
    expect(patch).not.toHaveBeenCalled();
    expect(remove).not.toHaveBeenCalled();
  });

  it('Allow 헤더는 핸들러를 적은 순서를 따른다', async () => {
    const action = methodHandlers({
      DELETE: async (_: Args) => null,
      POST: async (_: Args) => null,
    });

    const response = (await action(args('PUT'))) as Response;

    expect(response.headers.get('Allow')).toBe('DELETE, POST');
  });

  it('핸들러의 예상하지 못한 예외는 500 { error } 응답으로 바꾼다', async () => {
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    const action = methodHandlers({
      POST: async (_: Args) => {
        throw new Error('GraphQL Error');
      },
    });

    const response = (await action(args('POST'))) as Response;

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      error: '서버에서 문제가 발생했습니다. 잠시 후 다시 시도해주세요.',
    });
    expect(consoleError).toHaveBeenCalled();

    consoleError.mockRestore();
  });

  it('핸들러가 throw한 Response(redirect 등)는 그대로 다시 throw한다', async () => {
    const thrown = redirect('/sign-in');
    const action = methodHandlers({
      POST: async (_: Args) => {
        throw thrown;
      },
    });

    await expect(action(args('POST'))).rejects.toBe(thrown);
  });
});
