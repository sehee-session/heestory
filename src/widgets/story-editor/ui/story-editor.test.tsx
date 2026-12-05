import { useForm } from '@tanstack/react-form';
import { fireEvent, render, screen, within } from '@testing-library/react';
import type { ComponentProps } from 'react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { StoryFormValues as Values } from '~/entities/story';
import { createQueryWrapper } from '~/shared/config/test-utils';
import { StoryEditor } from './story-editor';

const TestStoryEditor = ({
  defaultValues = {
    title: '',
    content: '',
    thumbnailUrl: null,
    seriesId: null,
  },
  onSubmit = vi.fn(),
  series = [],
  preview = false,
  createdAt,
}: {
  defaultValues?: Values;
  onSubmit?: (values: Values) => void;
} & Partial<
  Pick<ComponentProps<typeof StoryEditor>, 'series' | 'preview' | 'createdAt'>
>) => {
  const form = useForm({
    defaultValues,
    onSubmit: ({ value }) => onSubmit(value),
  });

  return (
    <>
      <StoryEditor
        form={form}
        preview={preview}
        series={series}
        createdAt={createdAt}
      />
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

  it('preview면 폼 대신 입력한 내용과 넘긴 작성일로 미리보기를 보여준다', () => {
    renderEditor({
      preview: true,
      createdAt: new Date('2026-03-15T03:00:00Z'),
      defaultValues: { ...DEFAULT_VALUES, title: '미리 본 제목' },
    });

    expect(screen.queryByPlaceholderText('제목')).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: '미리 본 제목' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('time')).toHaveAttribute(
      'datetime',
      '2026-03-15T03:00:00.000Z',
    );
  });
});
