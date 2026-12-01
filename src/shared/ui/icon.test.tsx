import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Icon } from './icon';

describe('Icon', () => {
  it('이름에 맞는 lucide 아이콘을 렌더링하고 props를 전달한다', () => {
    const { container } = render(
      <Icon icon="darkmode" size={20} data-testid="icon" />,
    );

    const svg = container.querySelector('svg');
    expect(svg).toHaveClass('lucide-moon');
    expect(svg).toHaveAttribute('width', '20');
    expect(svg).toHaveAttribute('data-testid', 'icon');
  });
});
