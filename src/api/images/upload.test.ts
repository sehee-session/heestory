// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { AuthUser } from '~/entities/auth';
import {
  catchRouteResult,
  createTestContext,
  routeArgs,
  TEST_USER,
  toRouteResult,
} from '~/server/route-test-utils';

import { action } from './upload';

const ENDPOINT = 'https://heestory.test/api/images';
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const put = vi.fn();

const uploadRequest = (
  file?: File | string,
  { method = 'POST' }: { method?: string } = {},
) => {
  const body = new FormData();

  if (file !== undefined) {
    body.set('file', file);
  }

  return new Request(ENDPOINT, { method, body });
};

const pngFile = () =>
  new File([new Uint8Array([...PNG, 0, 0, 0, 0])], 'a.png', {
    type: 'image/png',
  });

const run = (request: Request, user: AuthUser | null = TEST_USER) =>
  action(
    routeArgs({
      request,
      context: createTestContext({ user, env: { IMAGES: { put } } }),
    }),
  );

describe('POST /api/images', () => {
  beforeEach(() => {
    put.mockReset().mockResolvedValue({});
  });

  it('이미지를 저장하고 201과 주소를 돌려준다', async () => {
    const result = await toRouteResult(await run(uploadRequest(pngFile())));

    expect(result.status).toBe(201);
    expect(result.body).toEqual({
      url: expect.stringMatching(
        new RegExp(`^/images/${TEST_USER.id}/[0-9a-f-]{36}\\.png$`),
      ),
    });
    expect(put).toHaveBeenCalledWith(
      expect.stringMatching(new RegExp(`^${TEST_USER.id}/`)),
      expect.any(Uint8Array),
      { httpMetadata: { contentType: 'image/png' } },
    );
  });

  it('POST가 아니면 405와 Allow 헤더를 돌려준다', async () => {
    const result = await toRouteResult(
      await run(uploadRequest(pngFile(), { method: 'PUT' })),
    );

    expect(result.status).toBe(405);
    expect(result.headers.get('Allow')).toBe('POST');
  });

  it('비로그인이면 저장하지 않고 로그인 페이지로 보낸다', async () => {
    const result = await catchRouteResult(() =>
      run(uploadRequest(pngFile()), null),
    );

    expect(result.status).toBe(302);
    expect(result.headers.get('Location')).toBe(
      '/sign-in?returnTo=%2Fapi%2Fimages',
    );
    expect(put).not.toHaveBeenCalled();
  });

  it.each([
    ['file 필드가 없으면', uploadRequest()],
    ['file이 파일이 아니라 문자열이면', uploadRequest('not-a-file')],
    [
      'multipart가 아니면',
      new Request(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      }),
    ],
  ])('%s 400', async (_, request) => {
    const result = await toRouteResult(await run(request));

    expect(result).toMatchObject({
      status: 400,
      body: { error: '업로드할 이미지 파일이 필요합니다.' },
    });
    expect(put).not.toHaveBeenCalled();
  });

  it('이미지가 아니면 400', async () => {
    const file = new File(['<svg onload="alert(1)"/>'], 'a.png', {
      type: 'image/png',
    });

    const result = await toRouteResult(await run(uploadRequest(file)));

    expect(result).toMatchObject({
      status: 400,
      body: { error: 'JPEG, PNG, WebP, GIF 이미지만 올릴 수 있습니다.' },
    });
  });

  it('content-length가 한도를 넘으면 본문을 읽지 않고 413', async () => {
    const request = uploadRequest(pngFile());
    const formData = vi.spyOn(request, 'formData');
    request.headers.set('content-length', String(10 * 1024 * 1024));

    const result = await toRouteResult(await run(request));

    expect(result).toMatchObject({
      status: 413,
      body: { error: '이미지는 5MB까지 올릴 수 있습니다.' },
    });
    expect(formData).not.toHaveBeenCalled();
    expect(put).not.toHaveBeenCalled();
  });

  it('R2 저장이 실패하면 500', async () => {
    put.mockRejectedValue(new Error('r2 down'));
    vi.spyOn(console, 'error').mockImplementation(() => {});

    const result = await toRouteResult(await run(uploadRequest(pngFile())));

    expect(result.status).toBe(500);
  });
});
