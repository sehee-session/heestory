import { Typography, VStack } from '@sehee-design/react';
import { render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { describe, expect, it } from 'vitest';

import { StatusUI } from './status-page';

describe('작은 글자를 디자인 시스템 Typography로 그린다', () => {
  const typography = (props: React.ComponentProps<typeof Typography>) => {
    const view = render(<Typography {...props}>x</Typography>);
    const classes = [...view.container.firstElementChild!.classList];
    view.unmount();
    return classes;
  };

  it('작은 글자를 디자인 시스템 Typography로 그린다', () => {
    const expected = typography({ color: 'dim' });
    const Stub = createRoutesStub([
      {
        path: '/',
        Component: () => (
          <StatusUI code="404" title="제목" description="설명" />
        ),
      },
    ]);
    render(<Stub />);

    expect(screen.getByText('설명')).toHaveClass(...expected);
  });
});

describe('Stack 배치', () => {
  const stackClasses = () => {
    const view = render(<VStack gap="xs" />);
    const classes = [...view.container.firstElementChild!.classList];
    view.unmount();
    return classes;
  };

  it('디자인 시스템 Stack으로 배치한다', () => {
    const expected = stackClasses();
    const Stub = createRoutesStub([
      {
        path: '/',
        Component: () => (
          <StatusUI code="404" title="제목" description="설명" />
        ),
      },
    ]);
    const { container } = render(<Stub />);

    expect(container.querySelector('main')!.parentElement).toHaveClass(
      ...expected,
    );
  });
});
