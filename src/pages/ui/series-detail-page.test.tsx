import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  createRoutesStub,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { SeriesDetail } from '~/entities/series';
import type { AuthUser } from '~/entities/auth';
import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';

import SeriesPage from './series';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { get: vi.fn() },
}));

const SERIES_ID = '1d2e3f4a-5b6c-4d7e-8f9a-0b1c2d3e4f5a';

const OWNER: AuthUser = {
  id: '3f6c2a8e-5b1d-4c7a-9e2f-1a2b3c4d5e6f',
  email: 'hee@example.com',
  user_metadata: { user_name: 'hee' },
};

const story = (n: number) => ({
  id: `5b2c1d4e-8f3a-4b6c-9d7e-1a2b3c4d5e${String(n).padStart(2, '0')}`,
  title: `글 ${n}`,
  summary: '',
  thumbnailUrl: null,
  seriesOrder: n,
  createdAt: new Date(`2026-12-0${n}T00:00:00.000Z`),
});

const series: SeriesDetail = {
  id: SERIES_ID,
  userKey: OWNER.id,
  title: '회고록',
  thumbnailUrl: null,
  author: { id: OWNER.id, username: 'hee', avatarUrl: null },
  stories: [story(1), story(2), story(3)],
};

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

const renderSeriesPage = (
  entries: string[],
  { me = null }: { me?: AuthUser | null } = {},
) => {
  const { Wrapper } = createQueryWrapper();
  const Stub = createRoutesStub([
    {
      id: 'root',
      path: '/',
      loader: () => ({ user: me }),
      Component: () => (
        <>
          <Outlet />
          <LocationSearch />
          <BackButton />
        </>
      ),
      children: [
        { path: 'users/:username', Component: () => <p>사용자 화면</p> },
        {
          path: 'series/:id',
          Component: SeriesPage,
          loader: () => ({ series }),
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

const PAGE = `/series/${SERIES_ID}`;

const orderButton = (label: string) =>
  screen.findByRole('button', { name: `정렬, ${label}` });
const search = () => screen.getByRole('status', { name: '주소 검색값' });
const firstStory = () => screen.getAllByRole('article')[0];

describe('시리즈 상세 화면', () => {
  beforeEach(() => {
    vi.mocked(fetcher.get)
      .mockReset()
      .mockReturnValue(new Promise(() => {}));
  });

  it('처음에는 [1편부터]로 1편이 맨 위에 있다', async () => {
    renderSeriesPage([PAGE]);

    expect(await orderButton('1편부터')).toBeInTheDocument();
    expect(firstStory()).toHaveTextContent('글 1');
  });

  it('정렬 버튼을 누르면 주소에 ?sort=desc가 붙고 최신 글이 맨 위로 온다', async () => {
    const user = renderSeriesPage([PAGE]);

    await user.click(await orderButton('1편부터'));

    await waitFor(() => expect(search()).toHaveTextContent('?sort=desc'));
    expect(await orderButton('최신부터')).toBeInTheDocument();
    expect(firstStory()).toHaveTextContent('글 3');
  });

  it('[최신부터]에서 다시 누르면 주소에서 sort를 지운다', async () => {
    const user = renderSeriesPage([`${PAGE}?sort=desc`]);

    await user.click(await orderButton('최신부터'));

    await waitFor(() => expect(search()).toBeEmptyDOMElement());
    expect(await orderButton('1편부터')).toBeInTheDocument();
    expect(firstStory()).toHaveTextContent('글 1');
  });

  it('?sort=desc로 바로 열면 [최신부터]로 보여준다', async () => {
    renderSeriesPage([`${PAGE}?sort=desc`]);

    expect(await orderButton('최신부터')).toBeInTheDocument();
    expect(firstStory()).toHaveTextContent('글 3');
  });

  it('모르는 sort 값이면 [1편부터]로 보여준다', async () => {
    renderSeriesPage([`${PAGE}?sort=unknown`]);

    expect(await orderButton('1편부터')).toBeInTheDocument();
    expect(firstStory()).toHaveTextContent('글 1');
  });

  it('정렬을 바꿔도 방문 기록이 쌓이지 않아 뒤로 가기는 이전 페이지로 간다', async () => {
    const user = renderSeriesPage(['/users/hee', PAGE]);

    await user.click(await orderButton('1편부터'));
    await waitFor(() => expect(search()).toHaveTextContent('?sort=desc'));
    await user.click(await orderButton('최신부터'));
    await waitFor(() => expect(search()).toBeEmptyDOMElement());

    await user.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(await screen.findByText('사용자 화면')).toBeInTheDocument();
  });

  it('로그인한 사용자가 시리즈 주인이면 [시리즈 관리]를 보여준다', async () => {
    renderSeriesPage([PAGE], { me: OWNER });

    expect(
      await screen.findByRole('link', { name: '시리즈 관리' }),
    ).toHaveAttribute('href', '/users/hee/series');
  });

  it.each([
    ['비로그인', null],
    ['다른 사용자', { ...OWNER, id: '6a7b8c9d-0e1f-4a2b-9c3d-4e5f6a7b8c9d' }],
  ])('%s면 [시리즈 관리]를 보여주지 않는다', async (_, me) => {
    renderSeriesPage([PAGE], { me });

    expect(
      await screen.findByRole('heading', { level: 1, name: '회고록' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: '시리즈 관리' }),
    ).not.toBeInTheDocument();
  });
});
