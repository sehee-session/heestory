import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRoutesStub, Link, useNavigate } from 'react-router';
import { describe, expect, it } from 'vitest';

import { LeaveConfirm } from './leave-confirm';

const renderEditor = (hasChanges: boolean) => {
  const Editor = () => {
    const navigate = useNavigate();

    return (
      <>
        <p>작성 화면</p>
        <Link to="/other">다른 곳</Link>
        <button onClick={() => navigate(-1)}>뒤로</button>
        <LeaveConfirm when={() => hasChanges} />
      </>
    );
  };

  const Stub = createRoutesStub([
    { path: '/', Component: () => <p>이전 화면</p> },
    { path: '/write', Component: Editor },
    { path: '/other', Component: () => <p>다른 화면</p> },
  ]);

  render(<Stub initialEntries={['/', '/write']} initialIndex={1} />);

  return userEvent.setup();
};

const dispatchBeforeUnload = () => {
  const event = new Event('beforeunload', { cancelable: true });
  window.dispatchEvent(event);

  return event;
};

describe('LeaveConfirm', () => {
  it('변경이 없으면 묻지 않고 이동한다', async () => {
    const user = renderEditor(false);

    await user.click(screen.getByRole('link', { name: '다른 곳' }));

    expect(await screen.findByText('다른 화면')).toBeInTheDocument();
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('"계속 쓰기"를 누르면 머물고, 다시 떠나려 하면 또 묻는다', async () => {
    const user = renderEditor(true);

    await user.click(screen.getByRole('link', { name: '다른 곳' }));
    await user.click(await screen.findByRole('button', { name: '계속 쓰기' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(screen.getByText('작성 화면')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: '다른 곳' }));

    expect(await screen.findByRole('alertdialog')).toBeInTheDocument();
  });

  it('"나가기"를 누르면 이동한다', async () => {
    const user = renderEditor(true);

    await user.click(screen.getByRole('link', { name: '다른 곳' }));
    await user.click(await screen.findByRole('button', { name: '나가기' }));

    expect(await screen.findByText('다른 화면')).toBeInTheDocument();
  });

  it('뒤로 가기도 묻고, "나가기"를 누르면 이전 화면으로 간다', async () => {
    const user = renderEditor(true);

    await user.click(screen.getByRole('button', { name: '뒤로' }));
    await user.click(await screen.findByRole('button', { name: '나가기' }));

    expect(await screen.findByText('이전 화면')).toBeInTheDocument();
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('변경이 있을 때만 새로고침·탭 닫기를 막는다', () => {
    renderEditor(true);

    expect(dispatchBeforeUnload().defaultPrevented).toBe(true);
  });

  it('변경이 없으면 새로고침·탭 닫기를 막지 않는다', () => {
    renderEditor(false);

    expect(dispatchBeforeUnload().defaultPrevented).toBe(false);
  });
});
