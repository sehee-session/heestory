import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Feedback } from './feedback';

describe('Feedback', () => {
  it('title만 있으면 title만 보여준다', () => {
    render(<Feedback title="없어요" />);

    expect(screen.getByText('없어요')).toBeInTheDocument();
  });

  it('thumbnail, description, action을 함께 보여준다', () => {
    render(
      <Feedback
        thumbnail={<span>thumb</span>}
        title="에러"
        description="다시 시도해 주세요"
        action={<button type="button">retry</button>}
      />,
    );

    expect(screen.getByText('thumb')).toBeInTheDocument();
    expect(screen.getByText('다시 시도해 주세요')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'retry' })).toBeInTheDocument();
  });
});
