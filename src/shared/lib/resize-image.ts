// 긴 변이 이 값을 넘는 이미지만 줄인다. 블로그 본문·썸네일 폭에는 충분하다.
export const RESIZE_MAX_SIDE = 1920;

// JPEG·WebP로 다시 저장할 때의 화질. 눈으로는 원본과 차이가 거의 없는 값이다.
const RESIZE_QUALITY = 0.9;

const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const renameExtension = (name: string, type: string) => {
  const extension = EXTENSIONS[type];
  const base = name.replace(/\.[^.]+$/, '');

  return extension ? `${base}.${extension}` : name;
};

const toBlob = (canvas: HTMLCanvasElement, type: string) =>
  new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, type, RESIZE_QUALITY);
  });

// 긴 변이 maxSide를 넘을 때만 같은 형식으로 줄인 새 파일을 돌려준다. 아니면 원본 그대로 돌려준다.
// - GIF는 canvas를 거치면 움직임이 사라지므로 줄이지 않는다.
// - 브라우저가 그 형식으로 저장하지 못하면(예: Safari의 WebP) canvas가 PNG로 저장하고, 확장자도 그에 맞춘다.
export const resizeImage = async (
  file: File,
  maxSide = RESIZE_MAX_SIDE,
): Promise<File> => {
  if (file.type === 'image/gif') {
    return file;
  }

  const bitmap = await createImageBitmap(file);

  try {
    const scale = maxSide / Math.max(bitmap.width, bitmap.height);

    if (scale >= 1) {
      return file;
    }

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);

    const context = canvas.getContext('2d');

    if (!context) {
      return file;
    }

    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    const blob = await toBlob(canvas, file.type);

    if (!blob) {
      return file;
    }

    return new File([blob], renameExtension(file.name, blob.type), {
      type: blob.type,
      lastModified: file.lastModified,
    });
  } finally {
    bitmap.close();
  }
};
