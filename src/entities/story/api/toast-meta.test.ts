import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { createQueryWrapper } from '~/shared/config/test-utils';

import { useWriteStory } from './use-write-story';
import { useEditStory } from './use-edit-story';
import { useDeleteStory } from './use-delete-story';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: {
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

describe.each([
  [
    'useWriteStory',
    useWriteStory,
    '스토리를 저장하는 중입니다.',
    '스토리가 저장되었습니다.',
  ],
  [
    'useEditStory',
    useEditStory,
    '스토리를 수정하는 중입니다.',
    '스토리가 수정되었습니다.',
  ],
  [
    'useDeleteStory',
    useDeleteStory,
    '스토리를 삭제하는 중입니다.',
    '스토리가 삭제되었습니다.',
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
