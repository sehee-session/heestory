import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';

import { prepareImage } from '../lib/prepare-image';
import { UPLOAD_IMAGE_MUTATION_KEY, useUploadImage } from './use-upload-image';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { post: vi.fn() },
}));

vi.mock('../lib/prepare-image', () => ({ prepareImage: vi.fn() }));

const renderUpload = () => {
  const { Wrapper, queryClient } = createQueryWrapper();

  return {
    queryClient,
    ...renderHook(() => useUploadImage(), { wrapper: Wrapper }),
  };
};

describe('useUploadImage', () => {
  beforeEach(() => {
    vi.mocked(fetcher.post)
      .mockReset()
      .mockResolvedValue({ url: '/images/u1/a.png' });
    vi.mocked(prepareImage)
      .mockReset()
      .mockImplementation(async (file) => file);
  });

  it('준비한 파일을 FormData의 file 필드로 POST /api/images에 보내고 주소를 돌려준다', async () => {
    const original = new File(['big'], 'a.png', { type: 'image/png' });
    const prepared = new File(['small'], 'a.png', { type: 'image/png' });
    vi.mocked(prepareImage).mockResolvedValue(prepared);
    const { result } = renderUpload();

    await expect(result.current.mutateAsync(original)).resolves.toEqual({
      url: '/images/u1/a.png',
    });

    expect(prepareImage).toHaveBeenCalledWith(original);
    const [url, body] = vi.mocked(fetcher.post).mock.lastCall ?? [];
    expect(url).toBe('/api/images');
    expect(body).toBeInstanceOf(FormData);
    expect((body as FormData).get('file')).toBe(prepared);
  });

  it('미리 확인에서 실패하면 요청하지 않고 그 메시지로 에러 상태가 된다', async () => {
    vi.mocked(prepareImage).mockRejectedValue(new Error('형식 오류'));
    const { result } = renderUpload();

    result.current.mutate(new File(['x'], 'a.txt', { type: 'text/plain' }));

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error?.message).toBe('형식 오류');
    expect(fetcher.post).not.toHaveBeenCalled();
  });

  it('업로드 중인지 mutation key로 알 수 있다', async () => {
    let resolve: (value: { url: string }) => void = () => {};
    vi.mocked(fetcher.post).mockReturnValue(
      new Promise((done) => {
        resolve = done;
      }),
    );
    const { result, queryClient } = renderUpload();

    result.current.mutate(new File(['x'], 'a.png', { type: 'image/png' }));

    await waitFor(() =>
      expect(
        queryClient.isMutating({ mutationKey: UPLOAD_IMAGE_MUTATION_KEY }),
      ).toBe(1),
    );

    resolve({ url: '/images/u1/a.png' });

    await waitFor(() =>
      expect(
        queryClient.isMutating({ mutationKey: UPLOAD_IMAGE_MUTATION_KEY }),
      ).toBe(0),
    );
  });
});
