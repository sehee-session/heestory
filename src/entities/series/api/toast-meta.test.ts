import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { createQueryWrapper } from '~/shared/config/test-utils';

import { useCreateSeries } from './use-create-series';
import { useEditSeries } from './use-edit-series';
import { useDeleteSeries } from './use-delete-series';
import { useReorderSeries } from './use-reorder-series';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: {
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

describe.each([
  [
    'useCreateSeries',
    useCreateSeries,
    '시리즈를 추가하는 중입니다.',
    '시리즈가 추가되었습니다.',
  ],
  [
    'useEditSeries',
    useEditSeries,
    '시리즈를 수정하는 중입니다.',
    '시리즈가 수정되었습니다.',
  ],
  [
    'useDeleteSeries',
    useDeleteSeries,
    '시리즈를 삭제하는 중입니다.',
    '시리즈가 삭제되었습니다.',
  ],
  [
    'useReorderSeries',
    useReorderSeries,
    '시리즈 순서를 저장하는 중입니다.',
    '시리즈 순서가 저장되었습니다.',
  ],
] as const)('%s 토스트 문구', (_name, useHook, loading, success) => {
  it('처리 중·성공 문구를 mutation에 단다', async () => {
    const { queryClient, Wrapper } = createQueryWrapper();
    const { result } = renderHook(() => useHook(), { wrapper: Wrapper });
    const mutate = result.current.mutateAsync as (
      variables: object,
    ) => Promise<unknown>;

    await mutate({});

    expect(queryClient.getMutationCache().getAll()[0].meta).toEqual({
      toast: { loading, success },
    });
  });
});
