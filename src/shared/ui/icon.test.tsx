import { Icon as SeheeIcon } from '@sehee-design/react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Icon } from './icon';
import * as styles from './icon.css';

describe('Icon', () => {
  it('디자인 시스템 아이콘을 렌더링하고 props를 전달한다', () => {
    const { container } = render(
      <Icon icon="moon" className="extra" data-testid="icon" />,
    );
    const expected = render(<SeheeIcon icon="moon" />).container;

    const svg = container.querySelector('svg');
    expect(svg?.innerHTML).toBe(expected.querySelector('svg')?.innerHTML);
    expect(svg).toHaveClass(...styles.size[24].split(' '), 'extra');
    expect(svg).toHaveAttribute('data-testid', 'icon');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
  });

  it('size에 맞는 크기 클래스를 붙인다', () => {
    const { container } = render(<Icon icon="moon" size={48} />);

    expect(container.querySelector('svg')).toHaveClass(
      ...styles.size[48].split(' '),
    );
  });
});
