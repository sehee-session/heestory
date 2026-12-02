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

// 시스템 다크 모드 설정(prefers-color-scheme)을 흉내 낸다. jsdom에는 matchMedia가 없다.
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
    delete document.documentElement.dataset.mode;
    vi.unstubAllGlobals();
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

  describe('저장된 모드가 없을 때(시스템 설정)', () => {
    it('시스템이 다크면 다크로 보고, html data-mode는 붙이지 않는다', () => {
      mockSystemDark(true);
      const { result } = setup({});

      expect(result.current.isDark).toBe(true);
      expect(document.documentElement.dataset.mode).toBeUndefined();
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

      expect(result.current.mode).toBe('white');
      expect(document.documentElement.dataset.mode).toBe('white');
      expect(submit).toHaveBeenCalledWith(
        { mode: 'white' },
        { method: 'patch', action: '/color-mode' },
      );
    });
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

    it('저장된 모드가 없던 상태에서 실패하면 data-mode를 지워 시스템 설정으로 되돌린다', () => {
      mockSystemDark(true);
      const { result, rerender } = setup({});

      act(() => result.current.toggle());
      finishSubmit(rerender, { success: false });

      expect(result.current.isDark).toBe(true);
      expect(document.documentElement.dataset.mode).toBeUndefined();
    });

    it('요청을 보내기 전 idle 상태에서는 되돌리지 않는다', () => {
      const { result, rerender } = setup({ colorMode: 'white' });

      act(() => result.current.toggle());
      rerender();

      expect(result.current.mode).toBe('dark');
    });
  });
});
