import { useForm } from '@tanstack/react-form';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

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
  it('기존 자기소개를 채우고 수정한 값으로 제출한다', async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    render(<TestForm intro="안녕하세요" onSubmit={onSubmit} />);

    const input = screen.getByPlaceholderText('Introduce yourself');
    expect(input).toHaveValue('안녕하세요');

    await user.clear(input);
    await user.type(input, '반갑습니다{Enter}');

    expect(onSubmit).toHaveBeenCalledWith({ intro: '반갑습니다' });
  });
});
