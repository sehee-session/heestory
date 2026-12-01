import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { InfiniteScrollTrigger } from './infinite-scroll-trigger';

type ObserverCallback = (entries: Array<{ isIntersecting: boolean }>) => void;

const observers: Array<{
  callback: ObserverCallback;
  options: IntersectionObserverInit;
  observe: ReturnType<typeof vi.fn>;
  disconnect: ReturnType<typeof vi.fn>;
}> = [];

class IntersectionObserverStub {
  observe = vi.fn();
  disconnect = vi.fn();

  constructor(callback: ObserverCallback, options: IntersectionObserverInit) {
    observers.push({
      callback,
      options,
      observe: this.observe,
      disconnect: this.disconnect,
    });
  }
}

describe('InfiniteScrollTrigger', () => {
  beforeEach(() => {
    observers.length = 0;
    vi.stubGlobal('IntersectionObserver', IntersectionObserverStub);
  });

  it('트리거 요소를 관찰하고 rootMargin을 전달한다', () => {
    const { container } = render(
      <InfiniteScrollTrigger onIntersect={vi.fn()} rootMargin="50px" />,
    );

    expect(observers).toHaveLength(1);
    expect(observers[0].observe).toHaveBeenCalledWith(container.firstChild);
    expect(observers[0].options).toMatchObject({
      root: null,
      rootMargin: '50px',
      threshold: 0,
    });
  });

  it('화면에 들어오면 onIntersect를 호출한다', () => {
    const onIntersect = vi.fn();
    render(<InfiniteScrollTrigger onIntersect={onIntersect} />);

    observers[0].callback([{ isIntersecting: false }]);
    expect(onIntersect).not.toHaveBeenCalled();

    observers[0].callback([{ isIntersecting: true }]);
    expect(onIntersect).toHaveBeenCalledTimes(1);
  });

  it('enabled가 false면 관찰하지 않는다', () => {
    render(<InfiniteScrollTrigger onIntersect={vi.fn()} enabled={false} />);

    expect(observers).toHaveLength(0);
  });

  it('unmount되면 observer를 해제한다', () => {
    const { unmount } = render(<InfiniteScrollTrigger onIntersect={vi.fn()} />);

    unmount();

    expect(observers[0].disconnect).toHaveBeenCalled();
  });
});
