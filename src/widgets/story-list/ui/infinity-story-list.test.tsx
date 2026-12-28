import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { StoryResponse } from '~/entities/story';
import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';

import { InfiniteStoryList } from './infinity-story-list';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { get: vi.fn() },
}));

type ObserverCallback = (entries: Array<{ isIntersecting: boolean }>) => void;

const observers: ObserverCallback[] = [];

class IntersectionObserverStub {
  constructor(callback: ObserverCallback) {
    observers.push(callback);
  }

  observe = vi.fn();
  disconnect = vi.fn();
}

const storyResponse = (
  id: string,
  author: StoryResponse['user_profiles'] = null,
): StoryResponse => ({
  id,
  thumbnail_url: null,
  title: `title ${id}`,
  summary: `summary ${id}`,
  content: '',
  user_key: 'u1',
  user_profiles: author,
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-01T00:00:00.000Z',
});

const page = (
  stories: StoryResponse[],
  nextCursor: string | null = null,
  hasNextPage = false,
) => ({ stories, nextCursor, hasNextPage });

const renderList = (props: React.ComponentProps<typeof InfiniteStoryList>) => {
  const { Wrapper } = createQueryWrapper();

  render(
    <Wrapper>
      <MemoryRouter>
        <InfiniteStoryList {...props} />
      </MemoryRouter>
    </Wrapper>,
  );
};

const lastParams = () =>
  Object.fromEntries(
    (vi.mocked(fetcher.get).mock.lastCall?.[1] as URLSearchParams).entries(),
  );

describe('InfiniteStoryList', () => {
  beforeEach(() => {
    observers.length = 0;
    vi.stubGlobal('IntersectionObserver', IntersectionObserverStub);
    vi.mocked(fetcher.get).mockReset();
  });

  it('불러오는 동안 로딩 스피너를 보여준다', () => {
    vi.mocked(fetcher.get).mockReturnValue(new Promise(() => {}));

    renderList({});

    expect(screen.getByRole('status')).toHaveTextContent('불러오는 중');
  });

  it('스토리 카드 목록을 보여준다', async () => {
    vi.mocked(fetcher.get).mockResolvedValue(
      page([storyResponse('1'), storyResponse('2')]),
    );

    renderList({});

    expect(await screen.findByText('title 1')).toBeInTheDocument();
    expect(screen.getByText('title 2')).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(2);
  });

  it('구분선은 글 사이에만 넣는다', async () => {
    vi.mocked(fetcher.get).mockResolvedValue(
      page([storyResponse('1'), storyResponse('2'), storyResponse('3')]),
    );

    renderList({});

    await screen.findByText('title 3');
    const [first, second, third] = screen.getAllByRole('article');
    expect(document.querySelectorAll('hr')).toHaveLength(2);
    expect(first.previousElementSibling).toBeNull();
    expect(first.nextElementSibling?.tagName).toBe('HR');
    expect(second.nextElementSibling?.tagName).toBe('HR');
    expect(third.nextElementSibling).toBeNull();
  });

  it('userKey가 있으면 해당 작성자의 글만 요청한다', async () => {
    vi.mocked(fetcher.get).mockResolvedValue(page([storyResponse('1')]));

    renderList({ userKey: 'u1' });

    await screen.findByText('title 1');
    expect(lastParams()).toMatchObject({ user_key: 'u1' });
  });

  describe('작성자 표시', () => {
    const author = {
      id: 'u1',
      username: 'hee',
      avatar_url: null,
      intro: null,
    };

    it('showAuthor가 false(기본값)면 작성자를 보여주지 않는다', async () => {
      vi.mocked(fetcher.get).mockResolvedValue(
        page([storyResponse('1', author)]),
      );

      renderList({});

      await screen.findByText('title 1');
      expect(
        screen.queryByRole('link', { name: /hee/ }),
      ).not.toBeInTheDocument();
    });

    it('showAuthor면 작성자 정보가 있는 글에만 작성자 링크를 보여준다', async () => {
      vi.mocked(fetcher.get).mockResolvedValue(
        page([storyResponse('1', author), storyResponse('2', null)]),
      );

      renderList({ showAuthor: true });

      await screen.findByText('title 1');
      const authorLinks = screen.getAllByRole('link', { name: /hee/ });
      expect(authorLinks).toHaveLength(1);
      expect(authorLinks[0]).toHaveAttribute('href', '/users/hee');
    });

    it('작성자는 글 링크 아래, 날짜와 같은 줄에 둔다', async () => {
      vi.mocked(fetcher.get).mockResolvedValue(
        page([storyResponse('1', author)]),
      );

      renderList({ showAuthor: true });

      const storyLink = await screen.findByRole('link', { name: 'title 1' });
      const authorLink = screen.getByRole('link', { name: /hee/ });

      expect(storyLink).not.toContainElement(authorLink);
      expect(
        storyLink.compareDocumentPosition(authorLink) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
      expect(authorLink.parentElement?.querySelector('time')).not.toBeNull();
    });
  });

  it('글이 없으면 작성 안내를 보여준다', async () => {
    vi.mocked(fetcher.get).mockResolvedValue(page([]));

    renderList({});

    expect(
      await screen.findByText('아직 스토리가 없습니다.'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: '스토리 작성하기' }),
    ).toHaveAttribute('href', '/stories/new');
  });

  it('불러오기에 실패하면 에러 안내를 보여주고, 다시 시도할 수 있다', async () => {
    vi.mocked(fetcher.get)
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValueOnce(page([storyResponse('1')]));

    renderList({});

    expect(
      await screen.findByText('스토리를 불러오지 못했습니다.'),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '다시 시도' }));

    expect(await screen.findByText('title 1')).toBeInTheDocument();
    expect(fetcher.get).toHaveBeenCalledTimes(2);
  });

  describe('무한 스크롤', () => {
    it('다음 페이지가 없으면 스크롤 트리거를 두지 않는다', async () => {
      vi.mocked(fetcher.get).mockResolvedValue(page([storyResponse('1')]));

      renderList({});

      await screen.findByText('title 1');
      expect(observers).toHaveLength(0);
    });

    it('트리거가 화면에 들어오면 다음 페이지를 이어서 보여준다', async () => {
      vi.mocked(fetcher.get)
        .mockResolvedValueOnce(
          page([storyResponse('1'), storyResponse('2')], 'c2', true),
        )
        .mockResolvedValueOnce(page([storyResponse('3')]));

      renderList({});

      await screen.findByText('title 2');
      await waitFor(() => expect(observers.length).toBeGreaterThan(0));

      act(() => {
        observers.at(-1)!([{ isIntersecting: true }]);
      });

      expect(await screen.findByText('title 3')).toBeInTheDocument();
      expect(lastParams()).toMatchObject({ after: 'c2' });
      expect(screen.getAllByRole('article')).toHaveLength(3);
    });
  });
});
