import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Spinner } from './spinner';
import * as spinnerStyles from './spinner.css';

describe('Spinner', () => {
  it('기본 크기는 lg다', () => {
    render(<Spinner />);

    expect(screen.getByRole('status', { name: 'Loading' })).toHaveClass(
      spinnerStyles.spinner.lg,
    );
  });

  it('size에 맞는 클래스를 쓴다', () => {
    render(<Spinner size="sm" />);

    expect(screen.getByRole('status')).toHaveClass(spinnerStyles.spinner.sm);
  });
});
