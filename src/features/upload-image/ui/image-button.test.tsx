import { VisuallyHidden } from '@sehee-design/react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ImageButton } from './image-button';

const png = (name = 'photo.png') =>
  new File(['png'], name, { type: 'image/png' });

const getFileInput = () =>
  screen.getByLabelText<HTMLInputElement>('본문 이미지 선택');

describe('ImageButton', () => {
  it('누르면 파일 선택 창을 연다', async () => {
    const user = userEvent.setup();
    render(<ImageButton onSelect={vi.fn()} />);
    const click = vi.spyOn(getFileInput(), 'click');

    await user.click(screen.getByRole('button', { name: '이미지 삽입' }));

    expect(click).toHaveBeenCalledTimes(1);
  });

  it('고른 파일을 onSelect로 넘기고 선택 값은 비운다', async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(<ImageButton onSelect={onSelect} />);
    const file = png();

    await user.upload(getFileInput(), file);

    expect(onSelect).toHaveBeenCalledWith(file);
    expect(getFileInput().value).toBe('');
  });
});

describe('디자인 시스템 적용', () => {
  it('파일 입력을 VisuallyHidden으로 숨긴다', () => {
    const view = render(<VisuallyHidden>x</VisuallyHidden>);
    const expected = [...view.container.firstElementChild!.classList];
    view.unmount();
    render(<ImageButton onSelect={vi.fn()} />);

    expect(screen.getByLabelText('본문 이미지 선택').parentElement).toHaveClass(
      ...expected,
    );
  });
});
