import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Input } from './input';
import * as inputStyles from './input.css';

describe('Input', () => {
  it('Input은 props를 전달하고 자체 클래스를 쓴다', () => {
    render(<Input aria-label="title" placeholder="제목" />);

    const input = screen.getByRole('textbox', { name: 'title' });
    expect(input).toHaveAttribute('placeholder', '제목');
    expect(input).toHaveClass(inputStyles.container);
  });

  it('넘긴 className을 기본 클래스와 합친다', () => {
    render(<Input aria-label="title" className="extra" />);

    expect(screen.getByRole('textbox', { name: 'title' })).toHaveClass(
      inputStyles.container,
      'extra',
    );
  });
});
