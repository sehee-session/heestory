import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { resizeImage } from './resize-image';

// jsdom에는 이미지 디코딩과 canvas가 없어서, 크기만 정해 둔 가짜 bitmap과 canvas로 확인한다
const close = vi.fn();
const drawImage = vi.fn();
let bitmapSize = { width: 0, height: 0 };
// toBlob이 실제로 저장하는 형식. 브라우저가 형식을 지원하지 않으면 PNG로 저장하는 상황을 흉내 낸다.
let savedType: string | null = null;

const file = (type: string, name = 'photo.jpg') =>
  new File([new Uint8Array(10)], name, { type, lastModified: 1000 });

beforeEach(() => {
  close.mockReset();
  drawImage.mockReset();
  savedType = null;

  vi.stubGlobal(
    'createImageBitmap',
    vi.fn(async () => ({ ...bitmapSize, close })),
  );
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    drawImage,
  } as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(
    (callback, type) => {
      callback(new Blob(['resized'], { type: savedType ?? type }));
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('resizeImage', () => {
  it('긴 변이 1920px 이하면 원본을 그대로 돌려준다', async () => {
    bitmapSize = { width: 1920, height: 1080 };
    const original = file('image/jpeg');

    await expect(resizeImage(original)).resolves.toBe(original);
    expect(drawImage).not.toHaveBeenCalled();
    expect(close).toHaveBeenCalled();
  });

  it('가로가 긴 큰 이미지는 비율을 지켜 긴 변 1920px로 줄인다', async () => {
    bitmapSize = { width: 4000, height: 3000 };

    const original = file('image/jpeg');
    const resized = await resizeImage(original);

    expect(drawImage).toHaveBeenCalledWith(expect.anything(), 0, 0, 1920, 1440);
    expect(HTMLCanvasElement.prototype.toBlob).toHaveBeenCalledWith(
      expect.any(Function),
      'image/jpeg',
      0.9,
    );
    expect(resized).not.toBe(original);
    expect(resized).toMatchObject({
      name: 'photo.jpg',
      type: 'image/jpeg',
      lastModified: 1000,
    });
    expect(await resized.text()).toBe('resized');
    expect(close).toHaveBeenCalled();
  });

  it('세로가 긴 이미지는 세로를 1920px로 줄인다', async () => {
    bitmapSize = { width: 3000, height: 6000 };

    await resizeImage(file('image/png', 'shot.png'));

    expect(drawImage).toHaveBeenCalledWith(expect.anything(), 0, 0, 960, 1920);
  });

  it('같은 형식으로 저장한다 (PNG는 PNG)', async () => {
    bitmapSize = { width: 4000, height: 3000 };

    const resized = await resizeImage(file('image/png', 'shot.png'));

    expect(resized).toMatchObject({ name: 'shot.png', type: 'image/png' });
  });

  it('브라우저가 WebP로 저장하지 못해 PNG가 나오면 확장자도 png로 맞춘다', async () => {
    bitmapSize = { width: 4000, height: 3000 };
    savedType = 'image/png';

    const resized = await resizeImage(file('image/webp', 'photo.webp'));

    expect(resized).toMatchObject({ name: 'photo.png', type: 'image/png' });
  });

  it('GIF는 움직임을 지키려고 읽지도 줄이지도 않는다', async () => {
    const gif = file('image/gif', 'anim.gif');

    await expect(resizeImage(gif)).resolves.toBe(gif);
    expect(createImageBitmap).not.toHaveBeenCalled();
  });

  it('canvas를 쓸 수 없으면 원본을 돌려준다', async () => {
    bitmapSize = { width: 4000, height: 3000 };
    vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(null);
    const original = file('image/jpeg');

    await expect(resizeImage(original)).resolves.toBe(original);
    expect(close).toHaveBeenCalled();
  });

  it('이미지를 읽을 수 없으면 에러를 던진다', async () => {
    vi.mocked(createImageBitmap).mockRejectedValue(new Error('decode failed'));

    await expect(resizeImage(file('image/jpeg'))).rejects.toThrow();
  });
});
