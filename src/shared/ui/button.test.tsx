import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { Button } from './button';
import { buttonVariants } from './button.css';

describe('Button', () => {
  it('기본 variant는 primary이고 className을 합친다', () => {
    render(<Button className="extra">save</Button>);

    const button = screen.getByRole('button', { name: 'save' });
    expect(button).toHaveClass(buttonVariants.primary, 'extra');
  });

  it('variant에 맞는 클래스를 쓴다', () => {
    render(<Button variant="secondary">cancel</Button>);

    expect(screen.getByRole('button', { name: 'cancel' })).toHaveClass(
      buttonVariants.secondary,
    );
  });

  it('ghost variant 클래스를 쓴다', () => {
    render(<Button variant="ghost">edit</Button>);

    expect(screen.getByRole('button', { name: 'edit' })).toHaveClass(
      buttonVariants.ghost,
    );
  });

  it('to가 있으면 링크로 렌더링한다', () => {
    render(
      <MemoryRouter>
        <Button to="/stories/new">write</Button>
      </MemoryRouter>,
    );

    const link = screen.getByRole('button', { name: 'write' });
    expect(link.tagName).toBe('A');
    expect(link).toHaveAttribute('href', '/stories/new');
    expect(link).toHaveClass(buttonVariants.primary);
  });

  it('disabled를 전달한다', () => {
    render(<Button disabled>save</Button>);

    expect(screen.getByRole('button', { name: 'save' })).toBeDisabled();
  });
});
