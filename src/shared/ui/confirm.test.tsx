import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Button } from './button';
import { Confirm } from './confirm';

const setup = (onConfirm: () => void | Promise<void> = vi.fn()) => {
  render(
    <Confirm
      trigger={<Button>삭제</Button>}
      title="삭제할까요?"
      description="되돌릴 수 없어요."
      confirmText="삭제하기"
      confirmVariant="warning"
      onConfirm={onConfirm}
    />,
  );

  return { onConfirm, user: userEvent.setup() };
};

const open = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole('button', { name: '삭제' }));

  return screen.findByRole('alertdialog');
};

describe('Confirm', () => {
  it('trigger를 누르기 전에는 다이얼로그가 없다', () => {
    setup();

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('trigger를 누르면 제목과 설명을 보여준다', async () => {
    const { user } = setup();

    const dialog = await open(user);

    expect(dialog).toHaveTextContent('삭제할까요?');
    expect(dialog).toHaveTextContent('되돌릴 수 없어요.');
    expect(screen.getByRole('button', { name: '취소' })).toBeInTheDocument();
  });

  it('취소를 누르면 onConfirm 없이 닫힌다', async () => {
    const { user, onConfirm } = setup();

    await open(user);
    await user.click(screen.getByRole('button', { name: '취소' }));

    await waitFor(() =>
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument(),
    );
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('확인을 누르면 onConfirm을 호출하고 닫힌다', async () => {
    const { user, onConfirm } = setup();

    await open(user);
    await user.click(screen.getByRole('button', { name: '삭제하기' }));

    expect(onConfirm).toHaveBeenCalledTimes(1);
    await waitFor(() =>
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument(),
    );
  });

  it('onConfirm이 끝날 때까지 처리 중 상태로 버튼을 막는다', async () => {
    let resolve!: () => void;
    const onConfirm = vi.fn(
      () => new Promise<void>((done) => (resolve = done)),
    );
    const { user } = setup(onConfirm);

    await open(user);
    await user.click(screen.getByRole('button', { name: '삭제하기' }));

    const pendingButton = await screen.findByRole('button', {
      name: '처리 중...',
    });
    expect(pendingButton).toBeDisabled();
    expect(screen.getByRole('button', { name: '취소' })).toBeDisabled();

    resolve();

    await waitFor(() =>
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument(),
    );
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('onConfirm이 실패하면 다이얼로그를 유지하고 버튼을 다시 풀어 준다', async () => {
    const onConfirm = vi.fn().mockRejectedValue(new Error('삭제 실패'));
    const { user } = setup(onConfirm);

    await open(user);
    await user.click(screen.getByRole('button', { name: '삭제하기' }));

    await waitFor(() =>
      expect(screen.getByRole('button', { name: '삭제하기' })).toBeEnabled(),
    );
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '취소' })).toBeEnabled();
  });
});

describe('Confirm open 방식', () => {
  it('확인해도 onOpenChange를 부르지 않아 여닫는 것은 밖에 맡긴다', async () => {
    const onConfirm = vi.fn();
    const onOpenChange = vi.fn();
    const user = userEvent.setup();
    render(
      <Confirm
        open
        onOpenChange={onOpenChange}
        title="나갈까요?"
        description="내용이 사라져요."
        onConfirm={onConfirm}
      />,
    );

    await user.click(await screen.findByRole('button', { name: '확인' }));

    expect(onConfirm).toHaveBeenCalledOnce();
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
