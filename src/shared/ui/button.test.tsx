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

    // 페이지를 옮기는 링크라 버튼 역할(role="button")을 붙이지 않는다
    const link = screen.getByRole('link', { name: 'write' });
    expect(link).toHaveAttribute('href', '/stories/new');
    expect(link).not.toHaveAttribute('role');
    expect(link).toHaveClass(buttonVariants.primary);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('to가 있을 때 aria-label과 variant 클래스를 링크에 붙인다', () => {
    render(
      <MemoryRouter>
        <Button to="/users/hee" variant="icon" aria-label="내 페이지">
          <span>H</span>
        </Button>
      </MemoryRouter>,
    );

    const link = screen.getByRole('link', { name: '내 페이지' });
    expect(link).toHaveClass(buttonVariants.icon);
  });

  it('disabled를 전달한다', () => {
    render(<Button disabled>save</Button>);

    expect(screen.getByRole('button', { name: 'save' })).toBeDisabled();
  });
});
