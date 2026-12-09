import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  createRoutesStub,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import type { SeriesSummary } from '~/entities/series';
import type { User } from '~/entities/user';
import { fetcher } from '~/shared/api/fetcher';
import {
  createQueryWrapper,
  WARM_UP_TIMEOUT,
  warmUpFirstRender,
} from '~/shared/config/test-utils';

import UserPage from './user';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { get: vi.fn() },
}));

const USER_ID = '3f6c2a8e-5b1d-4c7a-9e2f-1a2b3c4d5e6f';

const user: User = {
  id: USER_ID,
  username: 'hee',
  avatarUrl: null,
  intro: '안녕하세요',
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
};

const series: SeriesSummary[] = [
  {
    id: '1d2e3f4a-5b6c-4d7e-8f9a-0b1c2d3e4f5a',
    title: '회고록',
    thumbnailUrl: null,
    storyCount: 1,
  },
];

const LocationSearch = () => (
  <output aria-label="주소 검색값">{useLocation().search}</output>
);

const BackButton = () => {
  const navigate = useNavigate();

  return (
    <button type="button" onClick={() => navigate(-1)}>
      뒤로 가기
    </button>
  );
};

const renderUserPage = (...entries: string[]) => {
  const { Wrapper } = createQueryWrapper();
  const Stub = createRoutesStub([
    {
      id: 'root',
      path: '/',
      loader: () => ({ user: null }),
      Component: () => (
        <>
          <Outlet />
          <LocationSearch />
          <BackButton />
        </>
      ),
      children: [
        { path: 'stories', Component: () => <p>글 목록 페이지</p> },
        {
          path: 'users/:username',
          Component: UserPage,
          loader: () => ({ user, series }),
        },
      ],
    },
  ]);

  render(
    <Wrapper>
      <Stub initialEntries={entries} initialIndex={entries.length - 1} />
    </Wrapper>,
  );

  return userEvent.setup();
};

const tab = (name: string) => screen.findByRole('tab', { name });
const search = () => screen.getByRole('status', { name: '주소 검색값' });

beforeAll(
  warmUpFirstRender(
    () => {
      vi.mocked(fetcher.get).mockReturnValue(new Promise(() => {}));
      renderUserPage('/users/hee');
    },
    () => screen.getByRole('tab', { name: '글' }),
  ),
  WARM_UP_TIMEOUT,
);

describe('사용자 화면 탭', () => {
  beforeEach(() => {
    vi.mocked(fetcher.get)
      .mockReset()
      .mockReturnValue(new Promise(() => {}));
  });

  it('처음에는 [글] 탭이 골라져 있고 시리즈 그리드는 그리지 않는다', async () => {
    renderUserPage('/users/hee');

    expect(await tab('글')).toHaveAttribute('aria-selected', 'true');
    expect(
      screen.queryByRole('link', { name: '회고록' }),
    ).not.toBeInTheDocument();
  });

  it('[시리즈]를 누르면 주소에 ?tab=series가 붙고 시리즈 그리드를 보여준다', async () => {
    const userEvents = renderUserPage('/users/hee');

    await userEvents.click(await tab('시리즈'));

    await waitFor(() => expect(search()).toHaveTextContent('?tab=series'));
    expect(await tab('시리즈')).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('link', { name: '회고록' })).toHaveAttribute(
      'href',
      `/series/${series[0].id}`,
    );
  });

  it('?tab=series로 바로 열면 [시리즈] 탭이 골라져 있다', async () => {
    renderUserPage('/users/hee?tab=series');

    expect(await tab('시리즈')).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('link', { name: '회고록' })).toBeInTheDocument();
  });

  it('[글]로 돌아가면 주소에서 tab을 지운다', async () => {
    const userEvents = renderUserPage('/users/hee?tab=series');

    await userEvents.click(await tab('글'));

    await waitFor(() => expect(search()).toBeEmptyDOMElement());
    expect(await tab('글')).toHaveAttribute('aria-selected', 'true');
  });

  it('탭을 바꿔도 방문 기록이 쌓이지 않아 뒤로 가기는 이전 페이지로 간다', async () => {
    const userEvents = renderUserPage('/stories', '/users/hee');

    await userEvents.click(await tab('시리즈'));
    await waitFor(() => expect(search()).toHaveTextContent('?tab=series'));
    await userEvents.click(await tab('글'));
    await waitFor(() => expect(search()).toBeEmptyDOMElement());

    await userEvents.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(await screen.findByText('글 목록 페이지')).toBeInTheDocument();
  });

  it('모르는 tab 값이면 [글] 탭을 보여준다', async () => {
    renderUserPage('/users/hee?tab=unknown');

    expect(await tab('글')).toHaveAttribute('aria-selected', 'true');
  });
});
