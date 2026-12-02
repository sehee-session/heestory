import { useForm } from '@tanstack/react-form';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { StoryFormValues as Values } from '../model/story-form';
import { StoryForm } from './story-form';

const TestStoryForm = ({
  defaultValues = { title: '', content: '', thumbnailUrl: null },
  onSubmit = vi.fn(),
  thumbnail,
}: {
  thumbnail?: React.ReactNode;
  defaultValues?: Values;
  onSubmit?: (values: Values) => void;
}) => {
  const form = useForm({
    defaultValues,
    onSubmit: ({ value }) => onSubmit(value),
  });

  return (
    <>
      <StoryForm form={form} thumbnail={thumbnail} aria-label="story form" />
      <button type="button" onClick={() => form.handleSubmit()}>
        submit
      </button>
    </>
  );
};

const getTitle = () => screen.getByPlaceholderText('Title');
const getContent = () =>
  screen.getByPlaceholderText<HTMLTextAreaElement>('Tell your story...');

describe('StoryForm', () => {
  it('thumbnail을 넘기면 폼 맨 위에 보여준다', () => {
    render(<TestStoryForm thumbnail={<p>썸네일 자리</p>} />);

    const form = screen.getByRole('form', { name: 'story form' });
    expect(form.firstElementChild).toHaveTextContent('썸네일 자리');
  });

  it('기본값을 입력창에 채운다', () => {
    render(
      <TestStoryForm
        defaultValues={{ title: '제목', content: '내용', thumbnailUrl: null }}
      />,
    );

    expect(getTitle()).toHaveValue('제목');
    expect(getContent()).toHaveValue('내용');
    expect(
      screen.getByRole('form', { name: 'story form' }),
    ).toBeInTheDocument();
  });

  it('입력한 제목과 본문으로 제출한다', async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    render(<TestStoryForm onSubmit={onSubmit} />);

    await user.type(getTitle(), '새 글');
    await user.type(getContent(), '본문');
    await user.click(screen.getByRole('button', { name: 'submit' }));

    expect(onSubmit).toHaveBeenCalledWith({
      title: '새 글',
      content: '본문',
      thumbnailUrl: null,
    });
  });

  it('마크다운 도구로 본문에 서식을 넣는다', async () => {
    const user = userEvent.setup();
    render(<TestStoryForm />);

    await user.click(screen.getByRole('button', { name: 'Bold' }));

    expect(getContent()).toHaveValue('**text**');
  });

  it('목록에서 Enter를 누르면 다음 항목을 이어 준다', async () => {
    const user = userEvent.setup();
    render(<TestStoryForm />);

    await user.type(getContent(), '- one{Enter}');
    // handleMarkdownEnter는 다음 프레임에 커서를 옮기므로 그 뒤에 이어서 입력한다
    await new Promise((resolve) => requestAnimationFrame(resolve));
    await user.type(getContent(), 'two', {
      initialSelectionStart: getContent().selectionStart,
    });

    expect(getContent()).toHaveValue('- one\n- two');
  });
});
