import { IMAGE_UPLOAD } from '~/shared/constants';
import { createSeriesRepository } from '~/server/series/repository.server';
import { createStoryRepository } from '~/server/story/repository.server';
import { createAdminRepository } from '~/server/supabase/admin.server';

type StoryRepository = Pick<
  ReturnType<typeof createStoryRepository>,
  'getStoryImageUrls'
>;
type SeriesRepository = Pick<
  ReturnType<typeof createSeriesRepository>,
  'getSeriesImageUrls'
>;

const DAY_MS = 24 * 60 * 60 * 1000;

const IMAGE_URL_IN_TEXT = new RegExp(
  IMAGE_UPLOAD.URL_PATTERN.source.replace(/^\^|\$$/g, ''),
  'g',
);

export const IMAGE_CLEANUP = {
  MIN_AGE_MS: DAY_MS,
  DELETE_BATCH_SIZE: 1000,
  MAX_SAFE_DELETE_RATIO: 0.5,
  LOG_PREFIX: '[image-cleanup]',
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

export const collectUsedImageKeys = async ({
  storyRepository,
  seriesRepository,
}: {
  storyRepository: StoryRepository;
  seriesRepository: SeriesRepository;
}) => {
  const keys = new Set<string>();
  let after: string | null = null;
  let hasNextPage = true;

  while (hasNextPage) {
    const page = await storyRepository.getStoryImageUrls({ after });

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

  after = null;
  hasNextPage = true;

  while (hasNextPage) {
    const page = await seriesRepository.getSeriesImageUrls({ after });

    for (const { thumbnail_url } of page.series) {
      for (const key of extractImageKeys(thumbnail_url ?? '')) {
        keys.add(key);
      }
    }

    after = page.nextCursor;
    hasNextPage = page.hasNextPage && after !== null;
  }

  return keys;
};

const isSuspiciousDeletion = (unusedCount: number, staleCount: number) =>
  unusedCount > staleCount * IMAGE_CLEANUP.MAX_SAFE_DELETE_RATIO;

export const cleanUpUnusedImages = async ({
  bucket,
  storyRepository,
  seriesRepository,
  now = new Date(),
  dryRun = true,
}: {
  bucket: R2Bucket;
  storyRepository: StoryRepository;
  seriesRepository: SeriesRepository;
  now?: Date;
  dryRun?: boolean;
}) => {
  const staleKeys = await listStaleImageKeys(bucket, { now });
  const usedKeys = await collectUsedImageKeys({
    storyRepository,
    seriesRepository,
  });
  const unusedKeys = staleKeys.filter((key) => !usedKeys.has(key));

  if (dryRun) {
    console.log(IMAGE_CLEANUP.LOG_PREFIX, 'dry run', {
      stale: staleKeys.length,
      unused: unusedKeys.length,
      keys: unusedKeys,
    });

    return {
      dryRun,
      staleCount: staleKeys.length,
      unusedKeys,
      deletedCount: 0,
    };
  }

  if (isSuspiciousDeletion(unusedKeys.length, staleKeys.length)) {
    console.error(IMAGE_CLEANUP.LOG_PREFIX, 'aborted: too many to delete', {
      stale: staleKeys.length,
      unused: unusedKeys.length,
      keys: unusedKeys,
    });

    return {
      dryRun,
      staleCount: staleKeys.length,
      unusedKeys,
      deletedCount: 0,
    };
  }

  for (
    let start = 0;
    start < unusedKeys.length;
    start += IMAGE_CLEANUP.DELETE_BATCH_SIZE
  ) {
    await bucket.delete(
      unusedKeys.slice(start, start + IMAGE_CLEANUP.DELETE_BATCH_SIZE),
    );
  }

  console.log(IMAGE_CLEANUP.LOG_PREFIX, 'deleted', {
    stale: staleKeys.length,
    deleted: unusedKeys.length,
  });

  return {
    dryRun,
    staleCount: staleKeys.length,
    unusedKeys,
    deletedCount: unusedKeys.length,
  };
};

type CleanupEnv = Pick<
  Env,
  'IMAGES' | 'IMAGE_CLEANUP_DRY_RUN' | 'SUPABASE_URL' | 'SUPABASE_SECRET_KEY'
>;

export const runImageCleanup = (env: CleanupEnv, now = new Date()) =>
  cleanUpUnusedImages({
    bucket: env.IMAGES,
    storyRepository: createAdminRepository(env, createStoryRepository),
    seriesRepository: createAdminRepository(env, createSeriesRepository),
    now,
    dryRun: String(env.IMAGE_CLEANUP_DRY_RUN) !== 'false',
  });
