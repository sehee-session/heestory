import { useMutation } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { toast } from '../lib/toast';
import { ReactQueryProvider } from './react-query-provider';

vi.mock('../lib/toast', () => ({ toast: { error: vi.fn() } }));

const FailingMutation = ({ message }: { message: string }) => {
  const { mutate } = useMutation({
    mutationFn: () => Promise.reject(new Error(message)),
  });

  return (
    <button type="button" onClick={() => mutate()}>
      run
    </button>
  );
};

describe('ReactQueryProvider', () => {
  it('children을 렌더링한다', () => {
    render(
      <ReactQueryProvider>
        <p>content</p>
      </ReactQueryProvider>,
    );

    expect(screen.getByText('content')).toBeInTheDocument();
  });

  it('mutation이 실패하면 에러 메시지로 토스트를 띄운다', async () => {
    render(
      <ReactQueryProvider>
        <FailingMutation message="저장 실패" />
      </ReactQueryProvider>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'run' }));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('저장 실패', { id: undefined }),
    );
  });

  it('에러 메시지가 비어 있으면 기본 메시지를 쓴다', async () => {
    render(
      <ReactQueryProvider>
        <FailingMutation message="" />
      </ReactQueryProvider>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'run' }));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('Internal Server Error', {
        id: undefined,
      }),
    );
  });
});
