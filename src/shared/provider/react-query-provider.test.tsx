import { useMutation } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { toast } from '../lib/toast';
import { ReactQueryProvider } from './react-query-provider';

vi.mock('../lib/toast', () => ({
  toast: {
    loading: vi.fn(() => 'toast-1'),
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const messages = { loading: '저장 중', success: '저장 완료' };

const Mutation = ({
  mutationFn,
  meta,
}: {
  mutationFn: () => Promise<unknown>;
  meta?: { toast: typeof messages };
}) => {
  const { mutate } = useMutation({ mutationFn, meta });

  return (
    <button type="button" onClick={() => mutate()}>
      run
    </button>
  );
};

const runMutation = async (props: React.ComponentProps<typeof Mutation>) => {
  render(
    <ReactQueryProvider>
      <Mutation {...props} />
    </ReactQueryProvider>,
  );

  await userEvent.click(screen.getByRole('button', { name: 'run' }));
};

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
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('문구가 있으면 처리 중 토스트를 띄우고 같은 토스트를 성공으로 바꾼다', async () => {
    await runMutation({
      mutationFn: () => Promise.resolve(),
      meta: { toast: messages },
    });

    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith('저장 완료', {
        id: 'toast-1',
      }),
    );
    expect(toast.loading).toHaveBeenCalledWith('저장 중');
  });

  it('문구가 있는 mutation이 실패하면 처리 중 토스트를 에러로 바꾼다', async () => {
    await runMutation({
      mutationFn: () => Promise.reject(new Error('저장 실패')),
      meta: { toast: messages },
    });

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('저장 실패', { id: 'toast-1' }),
    );
    expect(toast.error).toHaveBeenCalledTimes(1);
    expect(toast.success).not.toHaveBeenCalled();
  });

  it('문구가 없으면 성공해도 토스트를 띄우지 않는다', async () => {
    const mutationFn = vi.fn(() => Promise.resolve());
    await runMutation({ mutationFn });

    await waitFor(() => expect(mutationFn).toHaveBeenCalled());
    expect(toast.loading).not.toHaveBeenCalled();
    expect(toast.success).not.toHaveBeenCalled();
  });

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
