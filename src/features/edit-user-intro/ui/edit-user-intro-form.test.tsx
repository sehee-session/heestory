import { useForm } from '@tanstack/react-form';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { USER_INTRO_MAX_LENGTH } from '~/entities/user';

import { EditUserIntroForm } from './edit-user-intro-form';

const TestForm = ({
  intro,
  onSubmit,
}: {
  intro: string;
  onSubmit: (values: { intro: string }) => void;
}) => {
  const form = useForm({
    defaultValues: { intro },
    onSubmit: ({ value }) => onSubmit(value),
  });

  return (
    <EditUserIntroForm
      form={form}
      onSubmit={(event) => {
        event.preventDefault();
        form.handleSubmit();
      }}
    />
  );
};

describe('EditUserIntroForm', () => {
  it('자기소개 입력칸 이름은 "자기소개"이다', () => {
    render(<TestForm intro="" onSubmit={vi.fn()} />);

    expect(screen.getByRole('textbox', { name: '자기소개' })).toBe(
      screen.getByPlaceholderText('자기소개를 입력해 주세요'),
    );
  });

  it('자기소개는 최대 길이까지만 입력된다', () => {
    render(<TestForm intro="" onSubmit={vi.fn()} />);

    expect(screen.getByRole('textbox', { name: '자기소개' })).toHaveAttribute(
      'maxlength',
      String(USER_INTRO_MAX_LENGTH),
    );
  });

  it('기존 자기소개를 채우고 수정한 값으로 제출한다', async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    render(<TestForm intro="안녕하세요" onSubmit={onSubmit} />);

    const input = screen.getByPlaceholderText('자기소개를 입력해 주세요');
    expect(input).toHaveValue('안녕하세요');

    await user.clear(input);
    await user.type(input, '반갑습니다{Enter}');

    expect(onSubmit).toHaveBeenCalledWith({ intro: '반갑습니다' });
  });
});

describe('디자인 시스템 적용', () => {
  it('입력칸 이름을 Field 라벨로 연결한다', () => {
    render(<TestForm intro="" onSubmit={vi.fn()} />);

    const input = screen.getByRole('textbox', { name: '자기소개' });
    expect(input.id).toMatch(/-control$/);
  });
});
