export const RESIZE_MAX_SIDE = 1920;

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
