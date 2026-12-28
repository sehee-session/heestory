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
    expect(svg).toHaveClass('extra');
    expect(svg).toHaveAttribute('data-testid', 'icon');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
  });

  it('size가 없으면 디자인 시스템 기본 크기를 그대로 둔다', () => {
    const { container } = render(<Icon icon="moon" />);
    const expected = render(<SeheeIcon icon="moon" />).container;

    expect(container.querySelector('svg')?.getAttribute('class')?.trim()).toBe(
      expected.querySelector('svg')?.getAttribute('class')?.trim(),
    );
  });

  it('size에 맞는 크기 클래스를 붙인다', () => {
    const { container } = render(<Icon icon="moon" size={48} />);

    expect(container.querySelector('svg')).toHaveClass(
      ...styles.size[48].split(' '),
    );
  });
});
