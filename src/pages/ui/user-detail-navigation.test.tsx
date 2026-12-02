import { render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { describe, expect, it } from 'vitest';

import { UserDetailNavigationButton } from './user-detail-navigation';

const renderButton = () => {
  const Stub = createRoutesStub([
    {
      id: 'root',
      path: '/',
      Component: UserDetailNavigationButton,
      loader: () => ({
        user: {
          id: 'u1',
          email: null,
          user_metadata: {
            user_name: 'hee',
            avatar_url: 'https://example.com/a.png',
          },
        },
      }),
    },
  ]);

  render(<Stub initialEntries={['/']} />);
};

describe('UserDetailNavigationButton', () => {
  it('"내 페이지"는 안에 다른 링크가 없는 링크 하나다', async () => {
    renderButton();

    const link = await screen.findByLabelText('내 페이지');

    expect(link.tagName).toBe('A');
    expect(link).toHaveAttribute('href', '/users/hee');
    expect(link.querySelector('a')).not.toBeInTheDocument();
    expect(document.querySelectorAll('a')).toHaveLength(1);
  });
});
