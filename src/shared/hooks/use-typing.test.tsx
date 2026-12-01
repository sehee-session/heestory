import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useTyping } from './use-typing';

const options = { speed: 10, deleteSpeed: 5, pause: 100 };

const advance = (ms: number) => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
};

describe('useTyping', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('speed 간격으로 한 글자씩 타이핑한다', () => {
    const { result } = renderHook(() => useTyping('abc', options));

    expect(result.current).toBe('');

    advance(10);
    expect(result.current).toBe('a');

    advance(10);
    expect(result.current).toBe('ab');

    advance(10);
    expect(result.current).toBe('abc');
  });

  it('다 치면 pause만큼 멈췄다가 deleteSpeed로 지우고 다시 타이핑한다', () => {
    const { result } = renderHook(() => useTyping('abc', options));

    advance(30);
    expect(result.current).toBe('abc');

    advance(99);
    expect(result.current).toBe('abc');

    advance(1);
    expect(result.current).toBe('ab');

    advance(5);
    expect(result.current).toBe('a');

    advance(5);
    expect(result.current).toBe('');

    advance(10);
    expect(result.current).toBe('a');
  });

  it('text가 바뀌면 처음부터 다시 타이핑한다', () => {
    const { result, rerender } = renderHook(
      ({ text }) => useTyping(text, options),
      { initialProps: { text: 'abc' } },
    );

    advance(20);
    expect(result.current).toBe('ab');

    rerender({ text: 'xyz' });
    expect(result.current).toBe('');

    advance(10);
    expect(result.current).toBe('x');
  });

  it('unmount되면 타이머를 정리한다', () => {
    const { unmount } = renderHook(() => useTyping('abc', options));

    expect(vi.getTimerCount()).toBeGreaterThan(0);

    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });
});
