import { HStack } from '@sehee-design/react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';

import { ReorderSeriesList } from './reorder-series-list';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { patch: vi.fn() },
}));

const stories = [
  { id: 's1', title: '1편' },
  { id: 's2', title: '2편' },
  { id: 's3', title: '3편' },
];

const renderList = () => {
  const onDone = vi.fn();
  const loader = vi.fn(() => null);
  const { Wrapper } = createQueryWrapper();
  const Stub = createRoutesStub([
    {
      path: '/',
      loader,
      Component: () => (
        <ReorderSeriesList seriesId="se1" stories={stories} onDone={onDone} />
      ),
    },
  ]);

  render(
    <Wrapper>
      <Stub />
    </Wrapper>,
  );

  return { onDone, loader, user: userEvent.setup() };
};

const titles = () =>
  within(screen.getByRole('list', { name: '글 순서' }))
    .getAllByRole('listitem')
    .map((item) => item.textContent);

const button = (name: string) => screen.getByRole('button', { name });

describe('ReorderSeriesList', () => {
  afterEach(() => {
    vi.mocked(fetcher.patch).mockReset();
  });

  it('번호와 함께 지금 순서대로 보여준다', async () => {
    renderList();

    await screen.findByRole('list', { name: '글 순서' });

    expect(titles()).toEqual(['11편', '22편', '33편']);
  });

  it('맨 위 ↑, 맨 아래 ↓, 바뀐 게 없을 때 [순서 저장]은 누를 수 없다', async () => {
    renderList();

    await screen.findByRole('list', { name: '글 순서' });

    expect(button('1편 위로')).toBeDisabled();
    expect(button('3편 아래로')).toBeDisabled();
    expect(button('1편 아래로')).toBeEnabled();
    expect(button('순서 저장')).toBeDisabled();
  });

  it('↑↓를 누르면 화면에서만 순서가 바뀌고 저장 전에는 API를 부르지 않는다', async () => {
    const { user } = renderList();

    await user.click(await screen.findByRole('button', { name: '3편 위로' }));

    expect(titles()).toEqual(['11편', '23편', '32편']);
    expect(button('순서 저장')).toBeEnabled();
    expect(fetcher.patch).not.toHaveBeenCalled();
  });

  it('원래 순서로 되돌리면 [순서 저장]이 다시 막힌다', async () => {
    const { user } = renderList();

    await user.click(await screen.findByRole('button', { name: '1편 아래로' }));
    await user.click(button('1편 위로'));

    expect(titles()).toEqual(['11편', '22편', '33편']);
    expect(button('순서 저장')).toBeDisabled();
  });

  it('저장하면 새 순서의 글 id로 PATCH하고 목록 새로고침 뒤 닫는다', async () => {
    vi.mocked(fetcher.patch).mockResolvedValue({ seriesId: 'se1' });
    const { onDone, loader, user } = renderList();

    await user.click(await screen.findByRole('button', { name: '3편 위로' }));
    await user.click(button('3편 위로'));
    const loadsBefore = loader.mock.calls.length;
    await user.click(button('순서 저장'));

    await waitFor(() => expect(onDone).toHaveBeenCalledOnce());
    expect(fetcher.patch).toHaveBeenCalledWith('/api/series/se1/order', {
      storyIds: ['s3', 's1', 's2'],
    });
    expect(loader.mock.calls.length).toBeGreaterThan(loadsBefore);
  });

  it('저장에 실패하면 바꾼 순서를 그대로 두고 닫지 않는다', async () => {
    vi.mocked(fetcher.patch).mockRejectedValue(new Error('저장 실패'));
    const { onDone, user } = renderList();

    await user.click(await screen.findByRole('button', { name: '3편 위로' }));
    await user.click(button('순서 저장'));

    await waitFor(() => expect(button('순서 저장')).toBeEnabled());
    expect(titles()).toEqual(['11편', '23편', '32편']);
    expect(onDone).not.toHaveBeenCalled();
  });

  it('[취소]를 누르면 저장하지 않고 닫는다', async () => {
    const { onDone, user } = renderList();

    await user.click(await screen.findByRole('button', { name: '3편 위로' }));
    await user.click(button('취소'));

    expect(onDone).toHaveBeenCalledOnce();
    expect(fetcher.patch).not.toHaveBeenCalled();
  });

  it('구분선은 글 사이에만 넣는다', async () => {
    renderList();

    const list = await screen.findByRole('list', { name: '글 순서' });
    const [first, second, third] = within(list).getAllByRole('listitem');

    expect(list.querySelectorAll('hr')).toHaveLength(2);
    expect(first.querySelector('hr')).toBeNull();
    expect(second.querySelector('hr')).not.toBeNull();
    expect(third.querySelector('hr')).not.toBeNull();
  });
});

describe('Stack 배치', () => {
  const stackClasses = () => {
    const view = render(<HStack gap="xs" />);
    const classes = [...view.container.firstElementChild!.classList];
    view.unmount();
    return classes;
  };

  it('디자인 시스템 Stack으로 배치한다', async () => {
    const expected = stackClasses();
    renderList();

    expect(
      (await screen.findAllByRole('button', { name: / 위로$/ }))[0]
        .parentElement,
    ).toHaveClass(...expected);
  });
});
