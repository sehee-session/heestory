import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRoutesStub } from 'react-router';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { fetcher } from '~/shared/api/fetcher';
import {
  createQueryWrapper,
  WARM_UP_TIMEOUT,
  warmUpFirstRender,
} from '~/shared/config/test-utils';

import WriteStoryPage from './write-story';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { post: vi.fn(), patch: vi.fn() },
}));

vi.mock('~/shared/lib/toast', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('~/shared/lib', async (importOriginal) => ({
  ...(await importOriginal<typeof import('~/shared/lib')>()),
  resizeImage: vi.fn(async (file: File) => file),
}));

const USER_ID = '3f6c2a8e-5b1d-4c7a-9e2f-1a2b3c4d5e6f';
const STORY_ID = '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d';
const UPLOADED_URL = `/images/${USER_ID}/0b6f1b5e-5c1a-4f0e-9a51-0f4e2b1c3d4e.png`;

const png = () => new File(['png'], 'photo.png', { type: 'image/png' });

const renderPage = (entry: string) => {
  const { Wrapper } = createQueryWrapper();
  const Stub = createRoutesStub([
    {
      path: '/stories/new',
      Component: WriteStoryPage,
      loader: () => ({ user: null, series: [] }),
    },
    { path: '/stories/:id', Component: () => <p>상세 페이지</p> },
  ]);

  render(
    <Wrapper>
      <Stub initialEntries={[entry]} />
    </Wrapper>,
  );

  return userEvent.setup();
};

const fileInput = () =>
  screen.findByLabelText<HTMLInputElement>('썸네일 이미지 선택');
const saveButton = () => screen.getByRole('button', { name: '저장' });
const previewButton = () => screen.getByRole('button', { name: '미리보기' });

beforeAll(
  warmUpFirstRender(
    () => renderPage('/stories/new'),
    () => screen.getByPlaceholderText('제목'),
  ),
  WARM_UP_TIMEOUT,
);

describe('글 작성 페이지 썸네일', () => {
  beforeEach(() => {
    vi.mocked(fetcher.post)
      .mockReset()
      .mockImplementation(async (url) =>
        url === '/api/images' ? { url: UPLOADED_URL } : { storyId: STORY_ID },
      );
  });

  it('올린 썸네일 주소를 글과 함께 저장한다', async () => {
    const user = renderPage('/stories/new');

    await user.upload(await fileInput(), png());
    await screen.findByRole('img', { name: '썸네일 미리보기' });
    await user.type(screen.getByPlaceholderText('제목'), '새 글');
    await user.type(screen.getByPlaceholderText('이야기를 들려주세요'), '본문');
    await user.click(saveButton());

    expect(await screen.findByText('상세 페이지')).toBeInTheDocument();
    expect(fetcher.post).toHaveBeenCalledWith('/api/stories', {
      title: '새 글',
      content: '본문',
      thumbnailUrl: UPLOADED_URL,
      seriesId: null,
    });
  });

  it('썸네일 없이 저장하면 null로 보낸다', async () => {
    const user = renderPage('/stories/new');

    await user.type(await screen.findByPlaceholderText('제목'), '새 글');
    await user.type(screen.getByPlaceholderText('이야기를 들려주세요'), '본문');
    await user.click(saveButton());

    await screen.findByText('상세 페이지');
    expect(fetcher.post).toHaveBeenCalledWith('/api/stories', {
      title: '새 글',
      content: '본문',
      thumbnailUrl: null,
      seriesId: null,
    });
  });

  it('업로드 중에는 저장·미리보기 버튼을 막는다', async () => {
    let resolve: (value: { url: string }) => void = () => {};
    vi.mocked(fetcher.post).mockReturnValue(
      new Promise((done) => {
        resolve = done;
      }),
    );
    const user = renderPage('/stories/new');

    await user.upload(await fileInput(), png());

    await waitFor(() => expect(saveButton()).toBeDisabled());
    expect(previewButton()).toBeDisabled();

    resolve({ url: UPLOADED_URL });

    await waitFor(() => expect(saveButton()).toBeEnabled());
    expect(previewButton()).toBeEnabled();
    expect(
      await screen.findByRole('img', { name: '썸네일 미리보기' }),
    ).toHaveAttribute('src', UPLOADED_URL);
  });

  it('미리보기에 올린 썸네일을 보여준다', async () => {
    const user = renderPage('/stories/new');

    await user.upload(await fileInput(), png());
    await screen.findByRole('img', { name: '썸네일 미리보기' });
    await user.click(screen.getByRole('button', { name: '미리보기' }));

    await waitFor(() =>
      expect(
        document.querySelector(`img[src="${UPLOADED_URL}"]`),
      ).toBeInTheDocument(),
    );
    expect(
      screen.queryByLabelText('썸네일 이미지 선택'),
    ).not.toBeInTheDocument();
  });
});
