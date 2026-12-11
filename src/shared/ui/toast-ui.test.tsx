import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import {
  addToast,
  getSnapshot,
  removeAllToasts,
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

    // 닫힘 상태는 퇴장 시간 뒤 제거되므로, 비동기 userEvent 대신 동기 클릭으로 바로 확인한다
    fireEvent.click(screen.getByRole('button', { name: '토스트 닫기' }));

    expect(screen.getByRole('status')).toHaveAttribute('data-state', 'closing');
    expect(getSnapshot()[0].visible).toBe(false);

    await waitFor(() =>
      expect(screen.queryByRole('status')).not.toBeInTheDocument(),
    );
  });
});
