import {
  IMAGE_ERROR,
  IMAGE_UPLOAD,
  type ImageMimeType,
} from '~/shared/constants';
import type { ErrorInfo } from '~/server/http/error-response.server';

type UploadImageResult =
  { ok: true; url: string; key: string } | { ok: false; error: ErrorInfo };

const startsWith = (bytes: Uint8Array, signature: number[], offset = 0) =>
  signature.every((byte, index) => bytes[offset + index] === byte);

export const detectImageType = (bytes: Uint8Array): ImageMimeType | null => {
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return 'image/jpeg';
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
    return 'image/png';
  if (startsWith(bytes, [0x47, 0x49, 0x46, 0x38])) return 'image/gif';
  if (
    startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) &&
    startsWith(bytes, [0x57, 0x45, 0x42, 0x50], 8)
  )
    return 'image/webp';

  return null;
};

export const uploadImage = async (
  bucket: R2Bucket,
  { file, userId }: { file: File; userId: string },
): Promise<UploadImageResult> => {
  if (file.size === 0) {
    return { ok: false, error: IMAGE_ERROR.FILE_REQUIRED };
  }

  if (file.size > IMAGE_UPLOAD.MAX_SIZE) {
    return { ok: false, error: IMAGE_ERROR.TOO_LARGE };
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const contentType = detectImageType(bytes);

  if (!contentType) {
    return { ok: false, error: IMAGE_ERROR.INVALID_TYPE };
  }

  const key = `${userId}/${crypto.randomUUID()}.${IMAGE_UPLOAD.TYPES[contentType]}`;

  await bucket.put(key, bytes, { httpMetadata: { contentType } });

  return { ok: true, key, url: `${IMAGE_UPLOAD.URL_PREFIX}${key}` };
};
