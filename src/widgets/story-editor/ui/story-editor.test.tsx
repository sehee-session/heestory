import { useForm } from '@tanstack/react-form';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import type { ComponentProps } from 'react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  STORY_TITLE_MAX_LENGTH,
  type StoryFormValues as Values,
} from '~/entities/story';
import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';
import { StoryEditor } from './story-editor';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { post: vi.fn() },
}));

vi.mock('~/shared/lib', async (importOriginal) => ({
  ...(await importOriginal<typeof import('~/shared/lib')>()),
  resizeImage: vi.fn(async (file: File) => file),
}));

const TestStoryEditor = ({
  defaultValues = {
    title: '',
    content: '',
    thumbnailUrl: null,
    seriesId: null,
  },
  onSubmit = vi.fn(),
  series = [],
}: {
  defaultValues?: Values;
  onSubmit?: (values: Values) => void;
} & Partial<Pick<ComponentProps<typeof StoryEditor>, 'series'>>) => {
  const form = useForm({
    defaultValues,
    onSubmit: ({ value }) => onSubmit(value),
  });

  return (
    <>
      <StoryEditor form={form} series={series} />
      <button type="button" onClick={() => form.handleSubmit()}>
        submit
      </button>
    </>
  );
};

const renderEditor = (props: Parameters<typeof TestStoryEditor>[0] = {}) => {
  const { Wrapper } = createQueryWrapper();
  return render(<TestStoryEditor {...props} />, { wrapper: Wrapper });
};

const SERIES = [
  { id: 's1', title: '회고록' },
  { id: 's2', title: 'vitest 공부' },
];
const DEFAULT_VALUES: Values = {
  title: '',
  content: '',
  thumbnailUrl: null,
  seriesId: null,
};

const getTitle = () => screen.getByPlaceholderText('제목');
const getSeries = () => screen.getByRole('combobox', { name: '시리즈' });
const getContent = () =>
  screen.getByPlaceholderText<HTMLTextAreaElement>('이야기를 들려주세요');

describe('StoryEditor', () => {
  it('썸네일 고르기를 폼 맨 위에 보여준다', () => {
    renderEditor();

    const form = getTitle().closest('form');
    expect(form?.firstElementChild).not.toBeNull();
    expect(
      within(form?.firstElementChild as HTMLElement).getByRole('button', {
        name: '썸네일 추가',
      }),
    ).toBeInTheDocument();
  });

  it('기본값을 입력창에 채운다', () => {
    renderEditor({
      defaultValues: {
        title: '제목',
        content: '내용',
        thumbnailUrl: null,
        seriesId: null,
      },
    });

    expect(getTitle()).toHaveValue('제목');
    expect(getContent()).toHaveValue('내용');
  });

  it('입력한 제목과 본문으로 제출한다', async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    renderEditor({ onSubmit });

    await user.type(getTitle(), '새 글');
    await user.type(getContent(), '본문');
    await user.click(screen.getByRole('button', { name: 'submit' }));

    expect(onSubmit).toHaveBeenCalledWith({
      title: '새 글',
      content: '본문',
      thumbnailUrl: null,
      seriesId: null,
    });
  });

  it('마크다운 도구로 본문에 서식을 넣는다', async () => {
    const user = userEvent.setup();
    renderEditor();

    await user.click(screen.getByRole('button', { name: '굵게' }));

    expect(getContent()).toHaveValue('**text**');
  });

  it('제목 입력칸 이름은 "제목"이다', () => {
    renderEditor();

    expect(screen.getByRole('textbox', { name: '제목' })).toBe(getTitle());
  });

  it('제목은 최대 길이까지만 입력된다', () => {
    renderEditor();

    expect(getTitle()).toHaveAttribute(
      'maxlength',
      String(STORY_TITLE_MAX_LENGTH),
    );
  });

  it('본문 입력칸 이름은 "본문"이고 서식 도구 글자가 섞이지 않는다', () => {
    renderEditor();

    const content = screen.getByRole('textbox', { name: '본문' });
    expect(content).toBe(getContent());
    expect(content.closest('label')).toBeNull();
  });

  it('서식 도구는 이름 있는 toolbar로 묶는다', () => {
    renderEditor();

    const toolbar = screen.getByRole('toolbar', { name: '서식' });
    expect(toolbar).toContainElement(
      screen.getByRole('button', { name: '굵게' }),
    );
  });

  it('목록에서 Enter를 누르면 다음 항목을 이어 준다', async () => {
    const user = userEvent.setup();
    renderEditor();

    await user.type(getContent(), '- one{Enter}');
    await new Promise((resolve) => requestAnimationFrame(resolve));
    await user.type(getContent(), 'two', {
      initialSelectionStart: getContent().selectionStart,
    });

    expect(getContent()).toHaveValue('- one\n- two');
  });

  it('본문에서 글자를 선택하고 괄호를 누르면 감싼 값으로 제출한다', async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    renderEditor({
      defaultValues: { ...DEFAULT_VALUES, content: 'it' },
      onSubmit,
    });
    getContent().setSelectionRange(0, 2);

    fireEvent.keyDown(getContent(), { key: '(' });
    await user.click(screen.getByRole('button', { name: 'submit' }));

    expect(getContent()).toHaveValue('(it)');
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ content: '(it)' }),
    );
  });

  describe('시리즈', () => {
    it('제목 다음, 본문 앞에 시리즈 고르기를 보여준다', () => {
      renderEditor({ series: SERIES });

      expect(
        getTitle().compareDocumentPosition(getSeries()) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
      expect(
        getSeries().compareDocumentPosition(getContent()) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    });

    it('기본값 seriesId에 해당하는 시리즈가 골라져 있다', () => {
      renderEditor({
        series: SERIES,
        defaultValues: { ...DEFAULT_VALUES, seriesId: 's2' },
      });

      expect(getSeries()).toHaveTextContent('vitest 공부');
    });

    it('시리즈를 고르면 제출 값의 seriesId가 바뀐다', async () => {
      const onSubmit = vi.fn();
      const user = userEvent.setup();
      renderEditor({ series: SERIES, onSubmit });

      await user.click(getSeries());
      await user.click(await screen.findByRole('option', { name: '회고록' }));
      await user.click(screen.getByRole('button', { name: 'submit' }));

      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ seriesId: 's1' }),
      );
    });
  });

  it('폼이 제출되어도 기본 동작(새로고침)을 막고 저장하지 않는다', () => {
    const onSubmit = vi.fn();
    renderEditor({ onSubmit });

    const form = getTitle().closest('form') as HTMLFormElement;
    expect(fireEvent.submit(form)).toBe(false);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  describe('본문 이미지', () => {
    const URL = '/images/u1/0b6f1b5e-5c1a-4f0e-9a51-0f4e2b1c3d4e.png';
    const TOKEN = '!\\[업로드 중… [0-9a-f]{8}\\]\\(\\)';
    const placeholderOnly = new RegExp(`^${TOKEN}$`);
    const placeholderAfter = (text: string) => new RegExp(`^${text}${TOKEN}$`);
    const png = (name = 'photo.png') =>
      new File(['png'], name, { type: 'image/png' });
    const getFileInput = () =>
      screen.getByLabelText<HTMLInputElement>('본문 이미지 선택');
    const pasteImage = (file = png()) =>
      fireEvent.paste(getContent(), {
        clipboardData: { files: [file], types: ['Files'] },
      });
    const dropFile = (...files: File[]) =>
      fireEvent.drop(getContent(), {
        dataTransfer: { files, types: ['Files'] },
      });

    const holdUpload = () => {
      let finish: (value: { url: string }) => void = () => {};
      let fail: (error: Error) => void = () => {};
      vi.mocked(fetcher.post).mockReturnValue(
        new Promise((resolve, reject) => {
          finish = resolve as typeof finish;
          fail = reject;
        }),
      );

      return {
        finish: () => act(async () => finish({ url: URL })),
        fail: () => act(async () => fail(new Error('upload failed'))),
      };
    };

    const holdEachUpload = () => {
      const finishers: ((value: { url: string }) => void)[] = [];
      vi.mocked(fetcher.post).mockImplementation(
        () =>
          new Promise((resolve) => {
            finishers.push(resolve as (value: { url: string }) => void);
          }),
      );

      return {
        finish: (index: number) =>
          act(async () => finishers[index]({ url: `${URL}?${index}` })),
      };
    };

    beforeEach(() => {
      vi.mocked(fetcher.post).mockReset().mockResolvedValue({ url: URL });
    });

    it('이미지 버튼으로 고르면 자리 표시가 들어갔다가 이미지로 바뀐다', async () => {
      const upload = holdUpload();
      const user = userEvent.setup();
      renderEditor();

      await user.upload(getFileInput(), png());

      expect(getContent().value).toMatch(placeholderOnly);

      await upload.finish();

      await waitFor(() =>
        expect(getContent()).toHaveValue(`![photo.png](${URL})`),
      );
    });

    it('본문 중간의 커서 위치에 넣는다', async () => {
      const user = userEvent.setup();
      renderEditor({ defaultValues: { ...DEFAULT_VALUES, content: 'ab' } });
      getContent().setSelectionRange(1, 1);

      await user.upload(getFileInput(), png());

      await waitFor(() =>
        expect(getContent()).toHaveValue(`a![photo.png](${URL})b`),
      );
    });

    it('본문 중간에 넣으면 업로드가 끝난 뒤 커서는 이미지 바로 뒤에 있다', async () => {
      const user = userEvent.setup();
      renderEditor({ defaultValues: { ...DEFAULT_VALUES, content: 'ab' } });
      getContent().setSelectionRange(1, 1);

      await user.upload(getFileInput(), png());

      const image = `![photo.png](${URL})`;
      await waitFor(() => expect(getContent()).toHaveValue(`a${image}b`));
      await act(
        () =>
          new Promise<void>((resolve) =>
            requestAnimationFrame(() => resolve()),
          ),
      );

      expect(getContent().selectionStart).toBe(1 + image.length);
    });

    it('붙여넣은 이미지를 올리고 기본 붙여넣기는 막는다', async () => {
      renderEditor();

      expect(pasteImage()).toBe(false);

      await waitFor(() =>
        expect(getContent()).toHaveValue(`![photo.png](${URL})`),
      );
    });

    it('이미지가 없는 붙여넣기는 건드리지 않는다', () => {
      renderEditor();

      expect(
        fireEvent.paste(getContent(), {
          clipboardData: { files: [], types: ['text/plain'] },
        }),
      ).toBe(true);
      expect(fetcher.post).not.toHaveBeenCalled();
    });

    it('끌어다 놓은 이미지를 올린다', async () => {
      renderEditor();

      expect(
        fireEvent.dragOver(getContent(), {
          dataTransfer: { types: ['Files'] },
        }),
      ).toBe(false);

      dropFile(png());

      await waitFor(() =>
        expect(getContent()).toHaveValue(`![photo.png](${URL})`),
      );
    });

    it('이미지가 아닌 파일을 놓으면 올리지 않고 브라우저가 열지 못하게 막는다', () => {
      renderEditor();

      expect(dropFile(new File(['t'], 'a.txt', { type: 'text/plain' }))).toBe(
        false,
      );
      expect(fetcher.post).not.toHaveBeenCalled();
      expect(getContent()).toHaveValue('');
    });

    it('올리기에 실패하면 자리 표시를 지운다', async () => {
      const upload = holdUpload();
      const user = userEvent.setup();
      renderEditor({ defaultValues: { ...DEFAULT_VALUES, content: '글' } });
      getContent().setSelectionRange(1, 1);

      await user.upload(getFileInput(), png());
      expect(getContent().value).toMatch(placeholderAfter('글'));

      await upload.fail();

      await waitFor(() => expect(getContent()).toHaveValue('글'));
    });

    it('올리는 동안 쓴 글은 지켜지고 이미지만 바뀐다', async () => {
      const upload = holdUpload();
      const user = userEvent.setup();
      renderEditor();

      await user.upload(getFileInput(), png());
      await user.click(getContent());
      await user.paste('뒷글');
      await upload.finish();

      await waitFor(() =>
        expect(getContent()).toHaveValue(`![photo.png](${URL})뒷글`),
      );
    });

    it('올리는 동안 같은 모양의 글자를 써도 진짜 자리 표시만 이미지로 바뀐다', async () => {
      const upload = holdUpload();
      const user = userEvent.setup();
      renderEditor();

      await user.upload(getFileInput(), png());
      await user.click(getContent());
      await user.paste('![업로드 중… ffffffff]()');
      await upload.finish();

      await waitFor(() =>
        expect(getContent()).toHaveValue(
          `![photo.png](${URL})![업로드 중… ffffffff]()`,
        ),
      );
    });

    it('올리는 동안 자리 표시를 지우면 이미지는 어디에도 넣지 않는다', async () => {
      const upload = holdUpload();
      const user = userEvent.setup();
      renderEditor({ defaultValues: { ...DEFAULT_VALUES, content: '글' } });
      getContent().setSelectionRange(1, 1);

      await user.upload(getFileInput(), png());
      fireEvent.change(getContent(), { target: { value: '새 글' } });
      await upload.finish();

      expect(getContent()).toHaveValue('새 글');
    });

    it('올리는 동안 붙여넣거나 놓은 이미지도 올려 각자 자리에 넣는다', async () => {
      const upload = holdEachUpload();
      renderEditor();

      pasteImage(png('first.png'));
      await waitFor(() => expect(fetcher.post).toHaveBeenCalledTimes(1));
      pasteImage(png('second.png'));
      dropFile(png('third.png'));
      await waitFor(() => expect(fetcher.post).toHaveBeenCalledTimes(3));

      await upload.finish(0);
      await upload.finish(1);
      await upload.finish(2);

      await waitFor(() =>
        expect(getContent()).toHaveValue(
          `![first.png](${URL}?0)![second.png](${URL}?1)![third.png](${URL}?2)`,
        ),
      );
    });

    it('올리는 동안 버튼으로 고른 이미지도 올려 자리에 넣는다', async () => {
      const upload = holdEachUpload();
      const user = userEvent.setup();
      renderEditor();

      await user.upload(getFileInput(), png('first.png'));
      await waitFor(() => expect(fetcher.post).toHaveBeenCalledTimes(1));
      expect(screen.getByRole('button', { name: '이미지 삽입' })).toBeEnabled();
      await user.upload(getFileInput(), png('second.png'));
      await waitFor(() => expect(fetcher.post).toHaveBeenCalledTimes(2));

      await upload.finish(0);
      await upload.finish(1);

      await waitFor(() =>
        expect(getContent()).toHaveValue(
          `![first.png](${URL}?0)![second.png](${URL}?1)`,
        ),
      );
    });

    it('여러 파일을 놓으면 이미지만 놓은 순서대로 모두 넣는다', async () => {
      const upload = holdEachUpload();
      renderEditor();

      dropFile(
        png('first.png'),
        new File(['t'], 'a.txt', { type: 'text/plain' }),
        png('second.png'),
      );
      await waitFor(() => expect(fetcher.post).toHaveBeenCalledTimes(2));

      await upload.finish(0);
      await upload.finish(1);

      await waitFor(() =>
        expect(getContent()).toHaveValue(
          `![first.png](${URL}?0)\n![second.png](${URL}?1)`,
        ),
      );
    });

    it('뒤에 넣은 이미지가 먼저 끝나도 서로의 자리를 덮지 않는다', async () => {
      const upload = holdEachUpload();
      renderEditor();

      dropFile(png('first.png'), png('second.png'));
      await waitFor(() => expect(fetcher.post).toHaveBeenCalledTimes(2));

      await upload.finish(1);

      expect(getContent().value).toMatch(
        new RegExp(`^${TOKEN}\n!\\[second\\.png\\]`),
      );

      await upload.finish(0);

      await waitFor(() =>
        expect(getContent()).toHaveValue(
          `![first.png](${URL}?0)\n![second.png](${URL}?1)`,
        ),
      );
    });

    it('여러 장이 거의 동시에 실패해도 자리 표시를 남기지 않는다', async () => {
      const heic = (name: string) =>
        new File(['x'], name, { type: 'image/heic' });
      renderEditor();

      dropFile(heic('a.heic'), heic('b.heic'));

      await waitFor(() => expect(getContent()).toHaveValue('\n'));
      expect(fetcher.post).not.toHaveBeenCalled();
    });
  });
});
