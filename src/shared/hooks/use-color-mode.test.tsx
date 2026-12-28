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
  colorMode?: 'dark' | 'light';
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
    delete document.documentElement.dataset.theme;
  });

  it('root loader의 colorMode로 시작한다', () => {
    const { result } = setup({ colorMode: 'dark' });

    expect(result.current.mode).toBe('dark');
  });

  it('저장된 모드가 없으면 system이고 data-theme를 붙이지 않는다', () => {
    const { result } = setup({});

    expect(result.current.mode).toBe('system');
    expect(document.documentElement.dataset.theme).toBeUndefined();
  });

  it('system을 고르면 data-theme를 지우고 서버에 알린다', () => {
    document.documentElement.dataset.theme = 'dark';
    const { result } = setup({ colorMode: 'dark' });

    act(() => result.current.setMode('system'));

    expect(result.current.mode).toBe('system');
    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(submit).toHaveBeenCalledWith(
      { mode: 'system' },
      { method: 'patch', action: '/color-mode' },
    );
  });

  it('지금 모드를 다시 고르면 요청하지 않는다', () => {
    const { result } = setup({ colorMode: 'dark' });

    act(() => result.current.setMode('dark'));

    expect(submit).not.toHaveBeenCalled();
  });

  it('모드를 고르면 html data-theme와 서버에 반영한다', () => {
    const { result } = setup({ colorMode: 'light' });

    act(() => result.current.setMode('dark'));

    expect(result.current.mode).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(submit).toHaveBeenCalledWith(
      { mode: 'dark' },
      { method: 'patch', action: '/color-mode' },
    );

    act(() => result.current.setMode('light'));

    expect(result.current.mode).toBe('light');
    expect(submit).toHaveBeenLastCalledWith(
      { mode: 'light' },
      { method: 'patch', action: '/color-mode' },
    );
  });

  it('요청 중이면 선택을 무시한다', () => {
    const { result } = setup({ colorMode: 'light', state: 'submitting' });

    expect(result.current.isSubmitting).toBe(true);

    act(() => result.current.setMode('dark'));

    expect(result.current.mode).toBe('light');
    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(submit).not.toHaveBeenCalled();
  });

  describe('서버 저장 결과', () => {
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
      const { result, rerender } = setup({ colorMode: 'light' });

      act(() => result.current.setMode('dark'));
      finishSubmit(rerender, { success: true });

      expect(result.current.mode).toBe('dark');
      expect(document.documentElement.dataset.theme).toBe('dark');
    });

    it.each([
      ['실패 응답', { success: false }],
      ['응답 없음', undefined],
    ])('%s 이면 이전 모드로 되돌린다', (_, data) => {
      const { result, rerender } = setup({ colorMode: 'light' });

      act(() => result.current.setMode('dark'));
      expect(result.current.mode).toBe('dark');

      finishSubmit(rerender, data);

      expect(result.current.mode).toBe('light');
      expect(document.documentElement.dataset.theme).toBe('light');
    });

    it('저장된 모드가 없던 상태에서 실패하면 data-theme를 지워 system으로 되돌린다', () => {
      const { result, rerender } = setup({});

      act(() => result.current.setMode('dark'));
      finishSubmit(rerender, { success: false });

      expect(result.current.mode).toBe('system');
      expect(document.documentElement.dataset.theme).toBeUndefined();
    });

    it('요청을 보내기 전 idle 상태에서는 되돌리지 않는다', () => {
      const { result, rerender } = setup({ colorMode: 'light' });

      act(() => result.current.setMode('dark'));
      rerender();

      expect(result.current.mode).toBe('dark');
    });
  });
});
