// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { IMAGE_UPLOAD } from '~/shared/constants';

import { detectImageType, uploadImage } from './upload.server';

const SIGNATURES = {
  'image/jpeg': [0xff, 0xd8, 0xff, 0xe0],
  'image/png': [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  'image/gif': [0x47, 0x49, 0x46, 0x38, 0x39, 0x61],
  'image/webp': [
    0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
  ],
};

const imageFile = (
  signature: number[],
  { name = 'a.png', type = 'image/png', size = 32 } = {},
) => {
  const bytes = new Uint8Array(Math.max(size, signature.length));
  bytes.set(signature);

  return new File([bytes], name, { type });
};

const USER_ID = 'user-1';
const put = vi.fn();
const bucket = { put } as unknown as R2Bucket;

describe('detectImageType', () => {
  it.each(Object.entries(SIGNATURES))('%s를 알아본다', (type, signature) => {
    expect(detectImageType(new Uint8Array(signature))).toBe(type);
  });

  it('이미지가 아니면 null', () => {
    expect(detectImageType(new TextEncoder().encode('<svg></svg>'))).toBeNull();
    expect(detectImageType(new Uint8Array())).toBeNull();
  });

  it('RIFF로 시작해도 WEBP가 아니면 null', () => {
    expect(
      detectImageType(
        new Uint8Array([
          0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x41, 0x56, 0x45,
        ]),
      ),
    ).toBeNull();
  });
});

describe('uploadImage', () => {
  beforeEach(() => {
    put.mockReset().mockResolvedValue({});
  });

  it('{userId}/{uuid}.{ext}로 저장하고 /images/ 주소를 돌려준다', async () => {
    const result = await uploadImage(bucket, {
      file: imageFile(SIGNATURES['image/png']),
      userId: USER_ID,
    });

    expect(result).toEqual({
      ok: true,
      key: expect.stringMatching(/^user-1\/[0-9a-f-]{36}\.png$/),
      url: expect.stringMatching(/^\/images\/user-1\/[0-9a-f-]{36}\.png$/),
    });
    expect(put).toHaveBeenCalledWith(
      result.ok ? result.key : '',
      expect.any(Uint8Array),
      { httpMetadata: { contentType: 'image/png' } },
    );
  });

  it('형식과 확장자는 브라우저가 보낸 type이 아니라 실제 내용으로 정한다', async () => {
    const result = await uploadImage(bucket, {
      file: imageFile(SIGNATURES['image/jpeg'], {
        name: 'photo.png',
        type: 'image/png',
      }),
      userId: USER_ID,
    });

    expect(result.ok && result.key).toMatch(/\.jpg$/);
    expect(put.mock.lastCall?.[2]).toEqual({
      httpMetadata: { contentType: 'image/jpeg' },
    });
  });

  it('매번 다른 주소를 만든다', async () => {
    const file = imageFile(SIGNATURES['image/gif']);
    const first = await uploadImage(bucket, { file, userId: USER_ID });
    const second = await uploadImage(bucket, { file, userId: USER_ID });

    expect(first.ok && second.ok && first.url !== second.url).toBe(true);
  });

  it('이미지가 아니면 저장하지 않고 형식 오류', async () => {
    const file = new File(['<script>alert(1)</script>'], 'a.png', {
      type: 'image/png',
    });

    const result = await uploadImage(bucket, { file, userId: USER_ID });

    expect(result).toEqual({
      ok: false,
      error: { status: 400, message: expect.stringContaining('JPEG') },
    });
    expect(put).not.toHaveBeenCalled();
  });

  it('빈 파일이면 파일 없음 오류', async () => {
    const result = await uploadImage(bucket, {
      file: new File([], 'empty.png', { type: 'image/png' }),
      userId: USER_ID,
    });

    expect(result).toMatchObject({ ok: false, error: { status: 400 } });
    expect(put).not.toHaveBeenCalled();
  });

  it('5MB를 넘으면 413, 딱 5MB는 저장한다', async () => {
    const tooLarge = await uploadImage(bucket, {
      file: imageFile(SIGNATURES['image/png'], {
        size: IMAGE_UPLOAD.MAX_SIZE + 1,
      }),
      userId: USER_ID,
    });

    expect(tooLarge).toMatchObject({ ok: false, error: { status: 413 } });
    expect(put).not.toHaveBeenCalled();

    const maxSize = await uploadImage(bucket, {
      file: imageFile(SIGNATURES['image/png'], { size: IMAGE_UPLOAD.MAX_SIZE }),
      userId: USER_ID,
    });

    expect(maxSize.ok).toBe(true);
  });
});
