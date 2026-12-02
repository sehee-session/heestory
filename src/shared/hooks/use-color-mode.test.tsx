import { act, renderHook } from '@testing-library/react';
import { useFetcher, useRouteLoaderData } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useColorMode } from './use-color-mode';

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useRouteLoaderData: vi.fn(),
  useFetcher: vi.fn(),
}));

const submit = vi.fn();

const setup = ({
  colorMode,
  state = 'idle',
}: {
  colorMode?: 'dark' | 'white';
  state?: 'idle' | 'submitting' | 'loading';
}) => {
  vi.mocked(useRouteLoaderData).mockReturnValue(
    (colorMode ? { colorMode } : undefined) as never,
  );
  vi.mocked(useFetcher).mockReturnValue({ state, submit } as never);

  return renderHook(() => useColorMode());
};

describe('useColorMode', () => {
  beforeEach(() => {
    submit.mockReset();
  });

  afterEach(() => {
    delete document.documentElement.dataset.mode;
  });

  it('root loader의 colorMode로 시작한다', () => {
    const { result } = setup({ colorMode: 'dark' });

    expect(result.current.mode).toBe('dark');
    expect(result.current.isDark).toBe(true);
  });

  it('root 데이터가 없으면 white로 시작한다', () => {
    const { result } = setup({});

    expect(result.current.mode).toBe('white');
    expect(result.current.isDark).toBe(false);
  });

  it('toggle하면 모드를 바꾸고 html data-mode와 서버에 반영한다', () => {
    const { result } = setup({ colorMode: 'white' });

    act(() => result.current.toggle());

    expect(result.current.mode).toBe('dark');
    expect(document.documentElement.dataset.mode).toBe('dark');
    expect(submit).toHaveBeenCalledWith(
      { mode: 'dark' },
      { method: 'patch', action: '/color-mode' },
    );

    act(() => result.current.toggle());

    expect(result.current.mode).toBe('white');
    expect(submit).toHaveBeenLastCalledWith(
      { mode: 'white' },
      { method: 'patch', action: '/color-mode' },
    );
  });

  it('요청 중이면 toggle을 무시한다', () => {
    const { result } = setup({ colorMode: 'white', state: 'submitting' });

    expect(result.current.isSubmitting).toBe(true);

    act(() => result.current.toggle());

    expect(result.current.mode).toBe('white');
    expect(document.documentElement.dataset.mode).toBeUndefined();
    expect(submit).not.toHaveBeenCalled();
  });

  describe('서버 저장 결과', () => {
    // 요청을 보낸 뒤 fetcher 상태가 submitting → idle(+data)로 바뀌는 흐름을 흉내 낸다
    const finishSubmit = (
      rerender: () => void,
      data: { success: boolean } | undefined,
    ) => {
      vi.mocked(useFetcher).mockReturnValue({
        state: 'submitting',
        submit,
      } as never);
      rerender();

      vi.mocked(useFetcher).mockReturnValue({
        state: 'idle',
        data,
        submit,
      } as never);
      rerender();
    };

    it('저장에 성공하면 바뀐 모드를 유지한다', () => {
      const { result, rerender } = setup({ colorMode: 'white' });

      act(() => result.current.toggle());
      finishSubmit(rerender, { success: true });

      expect(result.current.mode).toBe('dark');
      expect(document.documentElement.dataset.mode).toBe('dark');
    });

    it.each([
      ['실패 응답', { success: false }],
      ['응답 없음', undefined],
    ])('%s 이면 이전 모드로 되돌린다', (_, data) => {
      const { result, rerender } = setup({ colorMode: 'white' });

      act(() => result.current.toggle());
      expect(result.current.mode).toBe('dark');

      finishSubmit(rerender, data);

      expect(result.current.mode).toBe('white');
      expect(document.documentElement.dataset.mode).toBe('white');
    });

    it('요청을 보내기 전 idle 상태에서는 되돌리지 않는다', () => {
      const { result, rerender } = setup({ colorMode: 'white' });

      act(() => result.current.toggle());
      rerender();

      expect(result.current.mode).toBe('dark');
    });
  });
});
