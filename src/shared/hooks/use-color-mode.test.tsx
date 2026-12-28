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

const mockSystemDark = (matches: boolean) => {
  const listeners = new Set<() => void>();
  const mql = {
    matches,
    addEventListener: (_: string, listener: () => void) =>
      listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) =>
      listeners.delete(listener),
  };
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => mql),
  );

  return {
    change: (next: boolean) => {
      mql.matches = next;
      listeners.forEach((listener) => listener());
    },
  };
};

describe('useColorMode', () => {
  beforeEach(() => {
    submit.mockReset();
  });

  afterEach(() => {
    delete document.documentElement.dataset.theme;
    vi.unstubAllGlobals();
  });

  it('root loader의 colorMode로 시작한다', () => {
    const { result } = setup({ colorMode: 'dark' });

    expect(result.current.mode).toBe('dark');
    expect(result.current.isDark).toBe(true);
  });

  it('root 데이터가 없으면 light로 시작한다', () => {
    const { result } = setup({});

    expect(result.current.mode).toBe('light');
    expect(result.current.isDark).toBe(false);
  });

  describe('저장된 모드가 없을 때(시스템 설정)', () => {
    it('시스템이 다크면 다크로 보고, html data-theme는 붙이지 않는다', () => {
      mockSystemDark(true);
      const { result } = setup({});

      expect(result.current.isDark).toBe(true);
      expect(document.documentElement.dataset.theme).toBeUndefined();
    });

    it('시스템 설정이 바뀌면 따라간다', () => {
      const system = mockSystemDark(false);
      const { result } = setup({});

      expect(result.current.isDark).toBe(false);

      act(() => system.change(true));

      expect(result.current.isDark).toBe(true);
    });

    it('toggle하면 시스템과 반대 모드로 저장한다', () => {
      mockSystemDark(true);
      const { result } = setup({});

      act(() => result.current.toggle());

      expect(result.current.mode).toBe('light');
      expect(document.documentElement.dataset.theme).toBe('light');
      expect(submit).toHaveBeenCalledWith(
        { mode: 'light' },
        { method: 'patch', action: '/color-mode' },
      );
    });
  });

  it('toggle하면 모드를 바꾸고 html data-theme와 서버에 반영한다', () => {
    const { result } = setup({ colorMode: 'light' });

    act(() => result.current.toggle());

    expect(result.current.mode).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(submit).toHaveBeenCalledWith(
      { mode: 'dark' },
      { method: 'patch', action: '/color-mode' },
    );

    act(() => result.current.toggle());

    expect(result.current.mode).toBe('light');
    expect(submit).toHaveBeenLastCalledWith(
      { mode: 'light' },
      { method: 'patch', action: '/color-mode' },
    );
  });

  it('요청 중이면 toggle을 무시한다', () => {
    const { result } = setup({ colorMode: 'light', state: 'submitting' });

    expect(result.current.isSubmitting).toBe(true);

    act(() => result.current.toggle());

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

      act(() => result.current.toggle());
      finishSubmit(rerender, { success: true });

      expect(result.current.mode).toBe('dark');
      expect(document.documentElement.dataset.theme).toBe('dark');
    });

    it.each([
      ['실패 응답', { success: false }],
      ['응답 없음', undefined],
    ])('%s 이면 이전 모드로 되돌린다', (_, data) => {
      const { result, rerender } = setup({ colorMode: 'light' });

      act(() => result.current.toggle());
      expect(result.current.mode).toBe('dark');

      finishSubmit(rerender, data);

      expect(result.current.mode).toBe('light');
      expect(document.documentElement.dataset.theme).toBe('light');
    });

    it('저장된 모드가 없던 상태에서 실패하면 data-theme를 지워 시스템 설정으로 되돌린다', () => {
      mockSystemDark(true);
      const { result, rerender } = setup({});

      act(() => result.current.toggle());
      finishSubmit(rerender, { success: false });

      expect(result.current.isDark).toBe(true);
      expect(document.documentElement.dataset.theme).toBeUndefined();
    });

    it('요청을 보내기 전 idle 상태에서는 되돌리지 않는다', () => {
      const { result, rerender } = setup({ colorMode: 'light' });

      act(() => result.current.toggle());
      rerender();

      expect(result.current.mode).toBe('dark');
    });
  });
});
