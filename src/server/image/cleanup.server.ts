import { IMAGE_UPLOAD } from '~/shared/constants';

const DAY_MS = 24 * 60 * 60 * 1000;

export const IMAGE_CLEANUP = {
  MIN_AGE_MS: DAY_MS,
} as const;

const isUploadedImageKey = (key: string) =>
  IMAGE_UPLOAD.URL_PATTERN.test(`${IMAGE_UPLOAD.URL_PREFIX}${key}`);

export const listStaleImageKeys = async (
  bucket: R2Bucket,
  {
    now = new Date(),
    minAgeMs = IMAGE_CLEANUP.MIN_AGE_MS,
  }: { now?: Date; minAgeMs?: number } = {},
) => {
  const uploadedBefore = now.getTime() - minAgeMs;
  const keys: string[] = [];
  let cursor: string | undefined;

  do {
    const page = await bucket.list({ cursor });

    for (const object of page.objects) {
      if (
        isUploadedImageKey(object.key) &&
        object.uploaded.getTime() < uploadedBefore
      ) {
        keys.push(object.key);
      }
    }

    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);

  return keys;
};
