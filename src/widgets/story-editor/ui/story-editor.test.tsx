import { useForm } from '@tanstack/react-form';
import { render, screen, within } from '@testing-library/react';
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
}: {
  defaultValues?: Values;
  onSubmit?: (values: Values) => void;
}) => {
  const form = useForm({
    defaultValues,
    onSubmit: ({ value }) => onSubmit(value),
  });

  return (
    <>
      <StoryEditor form={form} preview={false} series={[]} />
      <button type="button" onClick={() => form.handleSubmit()}>
        submit
      </button>
    </>
  );
};

const renderEditor = (props: Parameters<typeof TestStoryEditor>[0] = {}) => {
  // 썸네일 고르기가 업로드 mutation을 쓰므로 QueryClient가 필요하다
  const { Wrapper } = createQueryWrapper();
  return render(<TestStoryEditor {...props} />, { wrapper: Wrapper });
};

const getTitle = () => screen.getByPlaceholderText('제목');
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
    // 도구 모음을 label로 감싸면 버튼·select 글자가 입력칸 이름에 섞인다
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
    // handleMarkdownEnter는 다음 프레임에 커서를 옮기므로 그 뒤에 이어서 입력한다
    await new Promise((resolve) => requestAnimationFrame(resolve));
    await user.type(getContent(), 'two', {
      initialSelectionStart: getContent().selectionStart,
    });

    expect(getContent()).toHaveValue('- one\n- two');
  });
});
