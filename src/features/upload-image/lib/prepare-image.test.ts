import { beforeEach, describe, expect, it, vi } from 'vitest';

import { IMAGE_UPLOAD } from '~/shared/constants';
import { resizeImage } from '~/shared/lib';

import { prepareImage } from './prepare-image';

vi.mock('~/shared/lib', () => ({ resizeImage: vi.fn() }));

const file = (type: string, size = 10) =>
  new File([new Uint8Array(size)], 'a', { type });

describe('prepareImage', () => {
  beforeEach(() => {
    vi.mocked(resizeImage)
      .mockReset()
      .mockImplementation(async (input) => input);
  });

  it.each(['image/jpeg', 'image/png', 'image/webp', 'image/gif'])(
    '%s 는 리사이징을 거친 파일을 돌려준다',
    async (type) => {
      const resized = file(type, 5);
      vi.mocked(resizeImage).mockResolvedValue(resized);

      await expect(prepareImage(file(type))).resolves.toBe(resized);
    },
  );

  it.each(['image/svg+xml', 'text/html', ''])(
    '%j 는 읽지 않고 형식 오류를 던진다',
    async (type) => {
      await expect(prepareImage(file(type))).rejects.toThrow(
        'JPEG, PNG, WebP, GIF 이미지만 올릴 수 있습니다.',
      );
      expect(resizeImage).not.toHaveBeenCalled();
    },
  );

  it('빈 파일은 읽지 않고 서버와 같은 "파일 없음" 오류를 던진다', async () => {
    await expect(prepareImage(file('image/png', 0))).rejects.toThrow(
      '업로드할 이미지 파일이 필요합니다.',
    );
    expect(resizeImage).not.toHaveBeenCalled();
  });

  it('내용을 읽을 수 없는 이미지는 형식 오류를 던진다', async () => {
    vi.mocked(resizeImage).mockRejectedValue(new Error('decode failed'));

    await expect(prepareImage(file('image/png'))).rejects.toThrow(
      'JPEG, PNG, WebP, GIF 이미지만 올릴 수 있습니다.',
    );
  });

  it('5MB가 넘는 사진도 줄여서 5MB 이하가 되면 통과한다', async () => {
    const small = file('image/jpeg', 1024);
    vi.mocked(resizeImage).mockResolvedValue(small);

    await expect(
      prepareImage(file('image/jpeg', IMAGE_UPLOAD.MAX_SIZE * 2)),
    ).resolves.toBe(small);
  });

  it('줄인 뒤에도 5MB가 넘으면 크기 오류를 던진다', async () => {
    await expect(
      prepareImage(file('image/gif', IMAGE_UPLOAD.MAX_SIZE + 1)),
    ).rejects.toThrow('이미지는 5MB까지 올릴 수 있습니다.');
  });

  it('딱 5MB는 통과한다', async () => {
    const exact = file('image/png', IMAGE_UPLOAD.MAX_SIZE);

    await expect(prepareImage(exact)).resolves.toBe(exact);
  });
});
