import { VisuallyHidden, Button, HStack } from '@sehee-design/react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';

import { ThumbnailPicker } from './thumbnail-picker';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { post: vi.fn() },
}));

vi.mock('~/shared/lib', async (importOriginal) => ({
  ...(await importOriginal<typeof import('~/shared/lib')>()),
  resizeImage: vi.fn(async (file: File) => file),
}));

const UPLOADED_URL = '/images/u1/0b6f1b5e-5c1a-4f0e-9a51-0f4e2b1c3d4e.png';

const png = () => new File(['png'], 'photo.png', { type: 'image/png' });

const renderPicker = ({
  initialValue = null,
  applyAccept = true,
  label,
}: {
  initialValue?: string | null;
  applyAccept?: boolean;
  label?: string;
} = {}) => {
  const onChange = vi.fn();
  const { Wrapper } = createQueryWrapper();

  const Harness = () => {
    const [value, setValue] = React.useState(initialValue);

    return (
      <ThumbnailPicker
        label={label}
        value={value}
        onChange={(next) => {
          onChange(next);
          setValue(next);
        }}
      />
    );
  };

  render(
    <Wrapper>
      <Harness />
    </Wrapper>,
  );

  return { onChange, user: userEvent.setup({ applyAccept }) };
};

const getFileInput = () =>
  screen.getByLabelText<HTMLInputElement>('썸네일 이미지 선택');

describe('ThumbnailPicker', () => {
  beforeEach(() => {
    vi.mocked(fetcher.post)
      .mockReset()
      .mockResolvedValue({ url: UPLOADED_URL });
  });

  it('비어 있으면 추가 버튼을 보여주고, 누르면 파일 선택 창을 연다', async () => {
    const { user } = renderPicker();
    const click = vi.spyOn(getFileInput(), 'click');

    await user.click(screen.getByRole('button', { name: '썸네일 추가' }));

    expect(click).toHaveBeenCalled();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('파일 선택 창은 4가지 이미지 형식만 보여준다', () => {
    renderPicker();

    expect(getFileInput()).toHaveAttribute(
      'accept',
      'image/jpeg,image/png,image/webp,image/gif',
    );
  });

  it('파일을 고르면 업로드하고 받은 주소로 미리보기를 보여준다', async () => {
    const { user, onChange } = renderPicker();

    await user.upload(getFileInput(), png());

    expect(
      await screen.findByRole('img', { name: '썸네일 미리보기' }),
    ).toHaveAttribute('src', UPLOADED_URL);
    expect(onChange).toHaveBeenCalledWith(UPLOADED_URL);
    expect(fetcher.post).toHaveBeenCalledWith(
      '/api/images',
      expect.any(FormData),
    );
  });

  it('업로드 중에는 스피너를 보여주고 버튼을 숨긴다', async () => {
    let resolve: (value: { url: string }) => void = () => {};
    vi.mocked(fetcher.post).mockReturnValue(
      new Promise((done) => {
        resolve = done;
      }),
    );
    const { user } = renderPicker();

    await user.upload(getFileInput(), png());

    expect(await screen.findByText('업로드 중...')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('불러오는 중');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();

    resolve({ url: UPLOADED_URL });

    expect(
      await screen.findByRole('img', { name: '썸네일 미리보기' }),
    ).toBeInTheDocument();
  });

  it('썸네일이 있으면 미리보기와 바꾸기·지우기를 보여준다', async () => {
    const { user } = renderPicker({ initialValue: UPLOADED_URL });
    const click = vi.spyOn(getFileInput(), 'click');

    expect(
      screen.getByRole('img', { name: '썸네일 미리보기' }),
    ).toHaveAttribute('src', UPLOADED_URL);

    await user.click(screen.getByRole('button', { name: '바꾸기' }));

    expect(click).toHaveBeenCalled();
  });

  it('지우기를 누르면 null로 바꾸고 다시 추가 버튼을 보여준다', async () => {
    const { user, onChange } = renderPicker({ initialValue: UPLOADED_URL });

    await user.click(screen.getByRole('button', { name: '지우기' }));

    expect(onChange).toHaveBeenCalledWith(null);
    expect(
      screen.getByRole('button', { name: '썸네일 추가' }),
    ).toBeInTheDocument();
  });

  it('업로드에 실패하면 기존 썸네일을 그대로 둔다', async () => {
    vi.mocked(fetcher.post).mockRejectedValue(new Error('업로드 실패'));
    const { user, onChange } = renderPicker({ initialValue: UPLOADED_URL });

    await user.upload(getFileInput(), png());

    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: '바꾸기' }),
      ).toBeInTheDocument(),
    );
    expect(
      screen.getByRole('img', { name: '썸네일 미리보기' }),
    ).toHaveAttribute('src', UPLOADED_URL);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('이미지가 아닌 파일은 서버에 보내지 않는다', async () => {
    const { user, onChange } = renderPicker({ applyAccept: false });

    await user.upload(
      getFileInput(),
      new File(['<svg/>'], 'a.svg', { type: 'image/svg+xml' }),
    );

    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: '썸네일 추가' }),
      ).toBeInTheDocument(),
    );
    expect(fetcher.post).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('같은 파일을 다시 고를 수 있게 선택 값을 비운다', async () => {
    const { user } = renderPicker();

    await user.upload(getFileInput(), png());
    await screen.findByRole('img', { name: '썸네일 미리보기' });

    expect(getFileInput().value).toBe('');
  });

  describe('label', () => {
    it('label을 넘기면 추가 버튼·파일 선택 이름을 바꾼다', () => {
      renderPicker({ label: '표지' });

      expect(
        screen.getByRole('button', { name: '표지 추가' }),
      ).toBeInTheDocument();
      expect(screen.getByLabelText('표지 이미지 선택')).toBeInTheDocument();
      expect(
        screen.queryByRole('button', { name: '썸네일 추가' }),
      ).not.toBeInTheDocument();
    });

    it('label을 넘기면 미리보기 대체 텍스트도 바꾼다', () => {
      renderPicker({ label: '표지', initialValue: UPLOADED_URL });

      expect(
        screen.getByRole('img', { name: '표지 미리보기' }),
      ).toHaveAttribute('src', UPLOADED_URL);
    });

    it('label이 없으면 지금처럼 썸네일 문구를 쓴다', () => {
      renderPicker({ initialValue: UPLOADED_URL });

      expect(
        screen.getByRole('img', { name: '썸네일 미리보기' }),
      ).toBeInTheDocument();
      expect(getFileInput()).toBeInTheDocument();
    });
  });
});

describe('썸네일 추가 버튼', () => {
  it('디자인 시스템 버튼으로 그린다', () => {
    const view = render(<Button variant="ghost">x</Button>);
    const expected = [...view.container.firstElementChild!.classList];
    view.unmount();
    renderPicker();

    expect(screen.getByRole('button', { name: '썸네일 추가' })).toHaveClass(
      ...expected,
    );
  });
});

describe('Stack 배치', () => {
  const stackClasses = () => {
    const view = render(<HStack gap="sm" justify="center" />);
    const classes = [...view.container.firstElementChild!.classList];
    view.unmount();
    return classes;
  };

  it('디자인 시스템 Stack으로 배치한다', async () => {
    const expected = stackClasses();
    vi.mocked(fetcher.post).mockReturnValue(new Promise(() => {}));
    const { user } = renderPicker();

    await user.upload(getFileInput(), png());

    expect((await screen.findByText('업로드 중...')).parentElement).toHaveClass(
      ...expected,
    );
  });
});

describe('디자인 시스템 적용', () => {
  it('파일 입력을 VisuallyHidden으로 숨긴다', () => {
    const view = render(<VisuallyHidden>x</VisuallyHidden>);
    const expected = [...view.container.firstElementChild!.classList];
    view.unmount();
    renderPicker();

    expect(getFileInput().parentElement).toHaveClass(...expected);
  });
});
