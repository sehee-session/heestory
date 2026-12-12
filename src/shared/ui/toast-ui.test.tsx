import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  addToast,
  getSnapshot,
  removeAllToasts,
  removeToast,
  updateToast,
  type ToastItem,
} from '../lib/toast-store';
import { ToastProvider } from './toast-ui';

const add = (toast: Partial<ToastItem> & Pick<ToastItem, 'id'>) => {
  act(() => {
    addToast({
      type: 'default',
      message: `message ${toast.id}`,
      visible: true,
      duration: Infinity,
      ...toast,
    });
  });
};

describe('ToastProvider', () => {
  afterEach(() => {
    act(() => removeAllToasts());
  });

  it('store에 추가된 토스트를 보여준다', () => {
    render(<ToastProvider />);

    add({ id: '1', message: '저장했어요', description: '방금 전' });

    const toast = screen.getByRole('status');
    expect(toast).toHaveTextContent('저장했어요');
    expect(toast).toHaveTextContent('방금 전');
    expect(toast).toHaveAttribute('data-state', 'open');
    expect(toast).toHaveAttribute('data-type', 'default');
  });

  it('error 토스트는 alert role을 쓴다', () => {
    render(<ToastProvider />);

    add({ id: '1', type: 'error', message: '실패' });

    expect(screen.getByRole('alert')).toHaveTextContent('실패');
  });

  it.each([
    ['info', 'lucide-info'],
    ['success', 'lucide-circle-check'],
    ['error', 'lucide-circle-alert'],
    ['warning', 'lucide-triangle-alert'],
    ['loading', 'lucide-loader-circle'],
  ] as const)('%s 타입은 아이콘(%s)을 보여준다', (type, iconClass) => {
    render(<ToastProvider />);

    add({ id: '1', type });

    const toast = screen.getByText('message 1').closest('[data-type]');
    expect(toast?.querySelector('svg')).toHaveClass(iconClass);
  });

  it('default 타입은 타입 아이콘 없이 닫기 아이콘만 있다', () => {
    render(<ToastProvider />);

    add({ id: '1' });

    expect(screen.getByRole('status').querySelectorAll('svg')).toHaveLength(1);
  });

  it('닫기 버튼을 누르면 닫히는 상태가 된다', async () => {
    render(<ToastProvider />);
    add({ id: '1' });

    fireEvent.click(screen.getByRole('button', { name: '토스트 닫기' }));

    expect(screen.getByRole('status')).toHaveAttribute('data-state', 'closing');
    expect(getSnapshot()[0].visible).toBe(false);

    await waitFor(() =>
      expect(screen.queryByRole('status')).not.toBeInTheDocument(),
    );
  });

  describe('겹쳐 쌓기', () => {
    const getToast = (id: string) =>
      screen.getByText(`message ${id}`).closest<HTMLElement>('[data-type]')!;

    it('보이는 토스트 3개를 넘는 것은 숨기고, 앞이 닫히면 다시 보인다', () => {
      render(<ToastProvider />);
      ['1', '2', '3', '4'].forEach((id) => add({ id }));

      expect(getToast('4')).not.toHaveAttribute('data-hidden');
      expect(getToast('2')).not.toHaveAttribute('data-hidden');
      expect(getToast('1')).toHaveAttribute('data-hidden');
      expect(getToast('1')).toHaveAttribute('inert');

      act(() => removeToast('4'));

      expect(getToast('1')).not.toHaveAttribute('data-hidden');
      expect(getToast('1')).not.toHaveAttribute('inert');
    });

    it('숨은 토스트의 닫기 버튼은 키보드 포커스 순서에서 빠지도록 inert 영역 안에 있다', () => {
      render(<ToastProvider />);
      ['1', '2', '3', '4'].forEach((id) => add({ id }));

      const [visible, hidden] = [getToast('2'), getToast('1')];
      const closeIn = (toast: HTMLElement) =>
        within(toast).getByRole('button', { name: '토스트 닫기' });

      expect(closeIn(hidden).closest('[inert]')).toBe(hidden);
      expect(closeIn(visible).closest('[inert]')).toBeNull();
    });

    it('닫히는 중인 토스트는 순서를 차지하지 않는다', () => {
      render(<ToastProvider />);
      ['1', '2', '3'].forEach((id) => add({ id }));

      act(() => removeToast('3'));

      const index = (id: string) =>
        getToast(id).style.getPropertyValue('--toast-index');

      expect(index('2')).toBe('0');
      expect(index('1')).toBe('1');
    });

    it('타입이 바뀌면 새 아이콘이 나타나는 애니메이션과 함께 만들어진다', () => {
      render(<ToastProvider />);
      add({ id: '1', type: 'loading' });

      const before = getToast('1').querySelector('svg');
      expect(before?.getAttribute('class')).not.toMatch(/iconEnter/);

      act(() => updateToast('1', { type: 'success' }));

      const after = getToast('1').querySelector('svg');
      expect(after).not.toBe(before);
      expect(after).toHaveClass('lucide-circle-check');
      expect(after?.getAttribute('class')).toMatch(/iconEnter/);
    });
  });

  describe('타이머 일시정지', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('마우스를 올리면 멈추고, 벗어나면 다시 센다', () => {
      const { container } = render(<ToastProvider />);
      const viewport = container.firstElementChild!;
      add({ id: '1', duration: 4000 });

      fireEvent.pointerEnter(viewport);
      act(() => {
        vi.advanceTimersByTime(10_000);
      });
      expect(screen.getByRole('status')).toHaveAttribute('data-state', 'open');

      fireEvent.pointerLeave(viewport);
      act(() => {
        vi.advanceTimersByTime(4000);
      });
      expect(screen.getByRole('status')).toHaveAttribute(
        'data-state',
        'closing',
      );
    });

    it('포커스가 들어오면 멈추고, 나가면 다시 센다', () => {
      render(<ToastProvider />);
      add({ id: '1', duration: 4000 });
      const close = screen.getByRole('button', { name: '토스트 닫기' });

      act(() => close.focus());
      act(() => {
        vi.advanceTimersByTime(10_000);
      });
      expect(screen.getByRole('status')).toHaveAttribute('data-state', 'open');

      act(() => close.blur());
      act(() => {
        vi.advanceTimersByTime(4000);
      });
      expect(screen.getByRole('status')).toHaveAttribute(
        'data-state',
        'closing',
      );
    });
  });

  describe('스와이프로 닫기', () => {
    const swipe = (target: Element, from: number, to: number) => {
      fireEvent.pointerDown(target, { clientX: from, pointerId: 1 });
      fireEvent.pointerMove(target, { clientX: to, pointerId: 1 });
      fireEvent.pointerUp(target, { clientX: to, pointerId: 1 });
    };

    it('왼쪽으로 80px 이상 밀면 닫힌다', () => {
      render(<ToastProvider />);
      add({ id: '1' });

      swipe(screen.getByRole('status'), 200, 100);

      const toast = screen.getByRole('status');
      expect(toast).toHaveAttribute('data-state', 'closing');
      expect(toast).toHaveAttribute('data-swiped', 'left');
    });

    it('오른쪽으로 80px 이상 밀면 닫힌다', () => {
      render(<ToastProvider />);
      add({ id: '1' });

      swipe(screen.getByRole('status'), 200, 290);

      expect(screen.getByRole('status')).toHaveAttribute(
        'data-swiped',
        'right',
      );
    });

    it('80px보다 짧게 밀면 제자리로 돌아온다', () => {
      render(<ToastProvider />);
      add({ id: '1' });

      swipe(screen.getByRole('status'), 200, 150);

      const toast = screen.getByRole('status');
      expect(toast).toHaveAttribute('data-state', 'open');
      expect(toast).not.toHaveAttribute('data-swiped');
      expect(toast).not.toHaveAttribute('data-swiping');
      expect(toast.style.getPropertyValue('--toast-swipe-x')).toBe('0px');
    });

    it('설명의 링크에서 시작한 드래그는 무시한다', () => {
      render(<ToastProvider />);
      add({ id: '1', description: <a href="/sign-in">로그인</a> });
      const toast = screen.getByRole('status');

      fireEvent.pointerDown(screen.getByRole('link', { name: '로그인' }), {
        clientX: 200,
        pointerId: 1,
      });

      expect(toast).not.toHaveAttribute('data-swiping');
    });

    it('닫기 버튼에서 시작한 드래그는 무시한다', () => {
      render(<ToastProvider />);
      add({ id: '1' });
      const toast = screen.getByRole('status');

      fireEvent.pointerDown(
        screen.getByRole('button', { name: '토스트 닫기' }),
        { clientX: 200, pointerId: 1 },
      );
      fireEvent.pointerMove(toast, { clientX: 50, pointerId: 1 });
      fireEvent.pointerUp(toast, { clientX: 50, pointerId: 1 });

      expect(toast).toHaveAttribute('data-state', 'open');
      expect(toast).not.toHaveAttribute('data-swiping');
    });
  });
});
