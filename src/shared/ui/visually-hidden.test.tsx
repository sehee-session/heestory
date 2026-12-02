import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { VisuallyHidden } from './visually-hidden';
import * as styles from './visually-hidden.css';

describe('VisuallyHidden', () => {
  it('글자는 DOM에 두고 숨김 클래스를 붙인다', () => {
    render(<VisuallyHidden className="extra">제목</VisuallyHidden>);

    const text = screen.getByText('제목');
    expect(text.tagName).toBe('SPAN');
    expect(text).toHaveClass(styles.visuallyHidden, 'extra');
  });

  it('감싼 label의 글자로 입력칸 이름이 된다', () => {
    render(
      <label>
        <VisuallyHidden>제목</VisuallyHidden>
        <input placeholder="Title" />
      </label>,
    );

    expect(screen.getByRole('textbox', { name: '제목' })).toBeInTheDocument();
  });
});
