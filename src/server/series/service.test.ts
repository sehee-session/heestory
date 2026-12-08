// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';

import type { SeriesResponse } from '~/entities/series';
import { getOwnedSeries } from './service.server';

const series = { id: 'series-1', user_key: 'owner' } as SeriesResponse;

const repositoryReturning = (result: SeriesResponse | undefined) => ({
  getSeriesOwner: vi.fn().mockResolvedValue(result),
});

describe('getOwnedSeries', () => {
  it('주인이면 시리즈를 돌려준다', async () => {
    const repository = repositoryReturning(series);

    const result = await getOwnedSeries(repository, {
      id: 'series-1',
      userId: 'owner',
    });

    expect(result).toEqual({ ok: true, series });
    expect(repository.getSeriesOwner).toHaveBeenCalledWith('series-1');
  });

  it('시리즈가 없으면 404 에러를 돌려준다', async () => {
    const result = await getOwnedSeries(repositoryReturning(undefined), {
      id: 'series-1',
      userId: 'owner',
    });

    expect(result).toMatchObject({
      ok: false,
      error: { status: 404, message: '시리즈를 찾을 수 없습니다.' },
    });
  });

  it('주인이 아니면 403 에러를 돌려준다', async () => {
    const result = await getOwnedSeries(repositoryReturning(series), {
      id: 'series-1',
      userId: 'someone-else',
    });

    expect(result).toMatchObject({ ok: false, error: { status: 403 } });
  });
});
