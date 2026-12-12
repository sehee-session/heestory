// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  IMAGE_CLEANUP,
  cleanUpUnusedImages,
  collectUsedImageKeys,
  extractImageKeys,
  listStaleImageKeys,
  runImageCleanup,
} from './cleanup.server';

const { requestMock, graphqlClientMock } = vi.hoisted(() => ({
  requestMock: vi.fn(),
  graphqlClientMock: vi.fn(),
}));

vi.mock('graphql-request', async (importOriginal) => ({
  ...(await importOriginal<typeof import('graphql-request')>()),
  GraphQLClient: vi.fn(function (
    this: { request: unknown },
    ...args: unknown[]
  ) {
    graphqlClientMock(...args);
    this.request = requestMock;
  }),
}));

const NOW = new Date('2026-12-03T00:00:00Z');
const HOUR_MS = 60 * 60 * 1000;
const OLD = new Date(NOW.getTime() - 25 * HOUR_MS);
const FRESH = new Date(NOW.getTime() - 23 * HOUR_MS);

const key = (n: number, ext = 'png') =>
  `user-1/00000000-0000-4000-8000-${String(n).padStart(12, '0')}.${ext}`;

const r2Object = (objectKey: string, uploaded = OLD) =>
  ({ key: objectKey, uploaded }) as R2Object;

const r2Page = (objects: R2Object[], cursor?: string): R2Objects =>
  cursor
    ? { objects, delimitedPrefixes: [], truncated: true, cursor }
    : { objects, delimitedPrefixes: [], truncated: false };

const createBucket = (...pages: R2Objects[]) => {
  const list = vi.fn();
  pages.forEach((page) => list.mockResolvedValueOnce(page));

  const bucketDelete = vi.fn().mockResolvedValue(undefined);

  return {
    bucket: { list, delete: bucketDelete } as unknown as R2Bucket,
    list,
    delete: bucketDelete,
  };
};

type StoryImageUrls = { thumbnail_url: string | null; content: string };

const storyPage = (
  stories: StoryImageUrls[],
  nextCursor: string | null = null,
) => ({ stories, nextCursor, hasNextPage: nextCursor !== null });

const seriesPage = (
  series: { thumbnail_url: string | null }[],
  nextCursor: string | null = null,
) => ({ series, nextCursor, hasNextPage: nextCursor !== null });

const createSeriesRepository = (...pages: ReturnType<typeof seriesPage>[]) => {
  const getSeriesImageUrls = vi.fn();
  pages.forEach((page) => getSeriesImageUrls.mockResolvedValueOnce(page));

  return {
    seriesRepository: { getSeriesImageUrls } as unknown as Parameters<
      typeof collectUsedImageKeys
    >[0]['seriesRepository'],
    getSeriesImageUrls,
  };
};

const emptySeriesRepository = () =>
  ({
    getSeriesImageUrls: vi
      .fn()
      .mockResolvedValue({ series: [], nextCursor: null, hasNextPage: false }),
  }) as unknown as Parameters<
    typeof collectUsedImageKeys
  >[0]['seriesRepository'];

const createRepository = (...pages: ReturnType<typeof storyPage>[]) => {
  const getStoryImageUrls = vi.fn();
  pages.forEach((page) => getStoryImageUrls.mockResolvedValueOnce(page));

  return {
    storyRepository: { getStoryImageUrls } as unknown as Parameters<
      typeof collectUsedImageKeys
    >[0]['storyRepository'],
    seriesRepository: emptySeriesRepository(),
    getStoryImageUrls,
  };
};

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('listStaleImageKeys', () => {
  it('cursor를 넘기며 마지막 페이지까지 읽는다', async () => {
    const { bucket, list } = createBucket(
      r2Page([r2Object(key(1))], 'next'),
      r2Page([r2Object(key(2))]),
    );

    await expect(listStaleImageKeys(bucket, { now: NOW })).resolves.toEqual([
      key(1),
      key(2),
    ]);
    expect(list).toHaveBeenNthCalledWith(1, { cursor: undefined });
    expect(list).toHaveBeenNthCalledWith(2, { cursor: 'next' });
  });

  it('올린 지 하루가 안 된 파일은 뺀다', async () => {
    const { bucket } = createBucket(
      r2Page([r2Object(key(1), OLD), r2Object(key(2), FRESH)]),
    );

    await expect(listStaleImageKeys(bucket, { now: NOW })).resolves.toEqual([
      key(1),
    ]);
  });

  it('업로드 형식이 아닌 파일은 뺀다', async () => {
    const { bucket } = createBucket(
      r2Page([
        r2Object('thumbnail/cover.jpg'),
        r2Object('user-1/not-a-uuid.png'),
        r2Object(key(1, 'svg')),
        r2Object(key(2)),
      ]),
    );

    await expect(listStaleImageKeys(bucket, { now: NOW })).resolves.toEqual([
      key(2),
    ]);
  });
});

describe('extractImageKeys', () => {
  it('마크다운과 절대 주소 안의 업로드 이미지 키를 찾는다', () => {
    const text = [
      `![a](/images/${key(1)})`,
      `<img src="https://heestory.dev/images/${key(2, 'webp')}">`,
    ].join('\n');

    expect(extractImageKeys(text)).toEqual([key(1), key(2, 'webp')]);
  });

  it('업로드 형식이 아닌 주소는 무시한다', () => {
    expect(
      extractImageKeys(
        'https://example.com/images/thumbnail/cover.jpg /images/../secret.png',
      ),
    ).toEqual([]);
  });
});

describe('collectUsedImageKeys', () => {
  it('모든 페이지의 썸네일과 본문에서 키를 모은다', async () => {
    const { storyRepository, seriesRepository, getStoryImageUrls } =
      createRepository(
        storyPage(
          [{ thumbnail_url: `/images/${key(1)}`, content: '본문' }],
          'cursor-1',
        ),
        storyPage([
          { thumbnail_url: null, content: `![b](/images/${key(2)})` },
          {
            thumbnail_url: 'https://example.com/images/thumbnail/a.jpg',
            content: `/images/${key(1)}`,
          },
        ]),
      );

    await expect(
      collectUsedImageKeys({ storyRepository, seriesRepository }),
    ).resolves.toEqual(new Set([key(1), key(2)]));
    expect(getStoryImageUrls).toHaveBeenNthCalledWith(1, { after: null });
    expect(getStoryImageUrls).toHaveBeenNthCalledWith(2, {
      after: 'cursor-1',
    });
  });
});

describe('collectUsedImageKeys: 시리즈 이미지', () => {
  it('모든 페이지의 시리즈 이미지도 쓰이는 키로 모은다', async () => {
    const { storyRepository } = createRepository(
      storyPage([{ thumbnail_url: `/images/${key(1)}`, content: '' }]),
    );
    const { seriesRepository, getSeriesImageUrls } = createSeriesRepository(
      seriesPage([{ thumbnail_url: `/images/${key(2)}` }], 'series-cursor'),
      seriesPage([
        { thumbnail_url: null },
        { thumbnail_url: `https://heestory.dev/images/${key(3, 'webp')}` },
      ]),
    );

    await expect(
      collectUsedImageKeys({ storyRepository, seriesRepository }),
    ).resolves.toEqual(new Set([key(1), key(2), key(3, 'webp')]));
    expect(getSeriesImageUrls).toHaveBeenNthCalledWith(1, { after: null });
    expect(getSeriesImageUrls).toHaveBeenNthCalledWith(2, {
      after: 'series-cursor',
    });
  });
});

describe('cleanUpUnusedImages', () => {
  const setup = () => {
    const r2 = createBucket(
      r2Page([
        r2Object(key(1), OLD),
        r2Object(key(2), FRESH),
        r2Object(key(3), OLD),
      ]),
    );
    const story = createRepository(
      storyPage([{ thumbnail_url: `/images/${key(1)}`, content: '' }]),
    );

    return { ...r2, ...story };
  };

  it('쓰이는 파일과 하루 안 된 파일은 두고, 안 쓰이는 파일만 지운다', async () => {
    const {
      bucket,
      storyRepository,
      seriesRepository,
      delete: bucketDelete,
    } = setup();

    const result = await cleanUpUnusedImages({
      bucket,
      storyRepository,
      seriesRepository,
      now: NOW,
      dryRun: false,
    });

    expect(bucketDelete).toHaveBeenCalledTimes(1);
    expect(bucketDelete).toHaveBeenCalledWith([key(3)]);
    expect(result).toEqual({
      dryRun: false,
      staleCount: 2,
      unusedKeys: [key(3)],
      deletedCount: 1,
    });
  });

  it('기본값은 드라이런이라 지우지 않고 대상만 로그로 남긴다', async () => {
    const {
      bucket,
      storyRepository,
      seriesRepository,
      delete: bucketDelete,
    } = setup();

    const result = await cleanUpUnusedImages({
      bucket,
      storyRepository,
      seriesRepository,
      now: NOW,
    });

    expect(bucketDelete).not.toHaveBeenCalled();
    expect(result).toMatchObject({ dryRun: true, deletedCount: 0 });
    expect(console.log).toHaveBeenCalledWith(
      IMAGE_CLEANUP.LOG_PREFIX,
      'dry run',
      { stale: 2, unused: 1, keys: [key(3)] },
    );
  });

  it('글 조회가 실패하면 아무것도 지우지 않는다', async () => {
    const { bucket, seriesRepository, delete: bucketDelete } = setup();
    const storyRepository = {
      getStoryImageUrls: vi.fn().mockRejectedValue(new Error('db down')),
    } as unknown as Parameters<
      typeof collectUsedImageKeys
    >[0]['storyRepository'];

    await expect(
      cleanUpUnusedImages({
        bucket,
        storyRepository,
        seriesRepository,
        now: NOW,
        dryRun: false,
      }),
    ).rejects.toThrow('db down');
    expect(bucketDelete).not.toHaveBeenCalled();
  });

  it('시리즈 이미지로 쓰이는 파일은 지우지 않는다', async () => {
    const { bucket, delete: bucketDelete } = createBucket(
      r2Page([r2Object(key(1)), r2Object(key(2))]),
    );
    const { storyRepository } = createRepository(storyPage([]));
    const { seriesRepository } = createSeriesRepository(
      seriesPage([{ thumbnail_url: `/images/${key(1)}` }]),
    );

    const result = await cleanUpUnusedImages({
      bucket,
      storyRepository,
      seriesRepository,
      now: NOW,
      dryRun: false,
    });

    expect(bucketDelete).toHaveBeenCalledWith([key(2)]);
    expect(result.unusedKeys).toEqual([key(2)]);
  });

  it('시리즈 조회가 실패하면 아무것도 지우지 않는다', async () => {
    const { bucket, storyRepository, delete: bucketDelete } = setup();
    const seriesRepository = {
      getSeriesImageUrls: vi.fn().mockRejectedValue(new Error('db down')),
    } as unknown as Parameters<
      typeof collectUsedImageKeys
    >[0]['seriesRepository'];

    await expect(
      cleanUpUnusedImages({
        bucket,
        storyRepository,
        seriesRepository,
        now: NOW,
        dryRun: false,
      }),
    ).rejects.toThrow('db down');
    expect(bucketDelete).not.toHaveBeenCalled();
  });

  it(`${IMAGE_CLEANUP.DELETE_BATCH_SIZE}개씩 나눠서 지운다`, async () => {
    const count = IMAGE_CLEANUP.DELETE_BATCH_SIZE + 1;
    const keys = Array.from({ length: count }, (_, n) => key(n));
    const usedKeys = Array.from({ length: count }, (_, n) => key(count + n));
    const { bucket, delete: bucketDelete } = createBucket(
      r2Page([...keys, ...usedKeys].map((objectKey) => r2Object(objectKey))),
    );
    const { storyRepository, seriesRepository } = createRepository(
      storyPage([
        {
          thumbnail_url: null,
          content: usedKeys.map((usedKey) => `/images/${usedKey}`).join('\n'),
        },
      ]),
    );

    await cleanUpUnusedImages({
      bucket,
      storyRepository,
      seriesRepository,
      now: NOW,
      dryRun: false,
    });

    expect(bucketDelete).toHaveBeenCalledTimes(2);
    expect(bucketDelete).toHaveBeenNthCalledWith(
      1,
      keys.slice(0, IMAGE_CLEANUP.DELETE_BATCH_SIZE),
    );
    expect(bucketDelete).toHaveBeenNthCalledWith(2, [keys.at(-1)]);
  });
});

describe('cleanUpUnusedImages: 삭제 안전장치', () => {
  const { LOG_PREFIX } = IMAGE_CLEANUP;

  const run = async ({ unused, used }: { unused: number; used: number }) => {
    const keys = Array.from({ length: unused + used }, (_, n) => key(n));
    const { bucket, delete: bucketDelete } = createBucket(
      r2Page(keys.map((objectKey) => r2Object(objectKey))),
    );
    const { storyRepository, seriesRepository } = createRepository(
      storyPage([
        {
          thumbnail_url: null,
          content: keys
            .slice(unused)
            .map((usedKey) => `/images/${usedKey}`)
            .join('\n'),
        },
      ]),
    );

    const result = await cleanUpUnusedImages({
      bucket,
      storyRepository,
      seriesRepository,
      now: NOW,
      dryRun: false,
    });

    return { result, bucketDelete };
  };

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('삭제 대상이 절반을 넘으면 지우지 않고 에러를 남긴다', async () => {
    const { result, bucketDelete } = await run({ unused: 2, used: 1 });

    expect(bucketDelete).not.toHaveBeenCalled();
    expect(result).toMatchObject({ deletedCount: 0 });
    expect(console.error).toHaveBeenCalledWith(
      LOG_PREFIX,
      'aborted: too many to delete',
      { stale: 3, unused: 2, keys: [key(0), key(1)] },
    );
  });

  it('삭제 대상이 딱 절반이면 지운다', async () => {
    const { result, bucketDelete } = await run({ unused: 2, used: 2 });

    expect(bucketDelete).toHaveBeenCalledTimes(1);
    expect(result.deletedCount).toBe(2);
  });
});

describe('runImageCleanup', () => {
  const env = (dryRun?: string, keys = [key(1)]) => {
    const r2 = createBucket(
      r2Page(keys.map((objectKey) => r2Object(objectKey))),
    );

    return {
      ...r2,
      env: {
        IMAGES: r2.bucket,
        IMAGE_CLEANUP_DRY_RUN: dryRun,
        SUPABASE_URL: 'https://project.supabase.co',
        SUPABASE_SECRET_KEY: 'secret-key',
      } as unknown as Parameters<typeof runImageCleanup>[0],
    };
  };

  beforeEach(() => {
    const emptyPage = {
      edges: [],
      pageInfo: { endCursor: null, hasNextPage: false },
    };

    requestMock.mockReset().mockResolvedValue({
      storiesCollection: emptyPage,
      seriesCollection: emptyPage,
    });
    graphqlClientMock.mockReset();
  });

  it('비밀 키로 시리즈 이미지도 조회한다', async () => {
    await runImageCleanup(env().env, NOW);

    expect(graphqlClientMock).toHaveBeenCalledTimes(2);
    expect(requestMock).toHaveBeenCalledWith(
      expect.stringContaining('GetSeriesImageUrls'),
      { first: 100, after: null },
    );
  });

  it('비밀 키로 글을 조회한다', async () => {
    await runImageCleanup(env().env, NOW);

    expect(graphqlClientMock).toHaveBeenCalledWith(
      'https://project.supabase.co/graphql/v1',
      { headers: { apikey: 'secret-key' } },
    );
  });

  it.each([['true'], [undefined], ['False'], ['']])(
    'IMAGE_CLEANUP_DRY_RUN이 %j이면 지우지 않는다',
    async (value) => {
      const { env: cleanupEnv, delete: bucketDelete } = env(value);

      await expect(runImageCleanup(cleanupEnv, NOW)).resolves.toMatchObject({
        dryRun: true,
      });
      expect(bucketDelete).not.toHaveBeenCalled();
    },
  );

  it('IMAGE_CLEANUP_DRY_RUN이 "false"일 때만 지운다', async () => {
    const { env: cleanupEnv, delete: bucketDelete } = env('false', [
      key(1),
      key(2),
    ]);
    requestMock.mockResolvedValue({
      storiesCollection: {
        edges: [{ node: { thumbnail_url: `/images/${key(2)}`, content: '' } }],
        pageInfo: { endCursor: null, hasNextPage: false },
      },
      seriesCollection: {
        edges: [],
        pageInfo: { endCursor: null, hasNextPage: false },
      },
    });

    await runImageCleanup(cleanupEnv, NOW);

    expect(bucketDelete).toHaveBeenCalledWith([key(1)]);
  });
});
