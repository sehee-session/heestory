import { IMAGE_UPLOAD } from '~/shared/constants';
import type { createStoryRepository } from '~/server/story/repository.server';

type StoryRepository = ReturnType<typeof createStoryRepository>;

const DAY_MS = 24 * 60 * 60 * 1000;

const IMAGE_URL_IN_TEXT = new RegExp(
  IMAGE_UPLOAD.URL_PATTERN.source.replace(/^\^|\$$/g, ''),
  'g',
);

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

export const extractImageKeys = (text: string) =>
  Array.from(text.matchAll(IMAGE_URL_IN_TEXT), ([url]) =>
    url.slice(IMAGE_UPLOAD.URL_PREFIX.length),
  );

export const collectUsedImageKeys = async (repository: StoryRepository) => {
  const keys = new Set<string>();
  let after: string | null = null;
  let hasNextPage = true;

  while (hasNextPage) {
    const page = await repository.getStoryImageUrls({ after });

    for (const { thumbnail_url, content } of page.stories) {
      for (const key of extractImageKeys(
        `${thumbnail_url ?? ''}\n${content}`,
      )) {
        keys.add(key);
      }
    }

    after = page.nextCursor;
    hasNextPage = page.hasNextPage && after !== null;
  }

  return keys;
};
