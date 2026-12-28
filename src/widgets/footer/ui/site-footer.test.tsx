import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { SiteFooter } from './site-footer';

describe('SiteFooter', () => {
  it('이름, 소개, GitHub 링크를 보여 준다', () => {
    render(<SiteFooter />);

    const footer = screen.getByRole('contentinfo');
    expect(footer).toHaveTextContent('Heestory');
    expect(footer).toHaveTextContent('개발자들의 이야기와 경험을 둘러보세요.');
    expect(screen.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/sehee-session/heestory',
    );
  });
});
