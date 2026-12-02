import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Textarea } from './textarea';
import * as textareaStyles from './textarea.css';

describe('Textarea', () => {
  it('Textarea는 props를 전달하고 넘긴 className을 기본 클래스와 합친다', () => {
    render(<Textarea aria-label="content" defaultValue="hi" className="x" />);

    const textarea = screen.getByRole('textbox', { name: 'content' });
    expect(textarea).toHaveValue('hi');
    expect(textarea).toHaveClass(textareaStyles.container);
    expect(textarea).toHaveClass('x');
  });
});
