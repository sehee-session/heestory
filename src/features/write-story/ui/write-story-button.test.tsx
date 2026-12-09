import { render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { describe, expect, it } from 'vitest';

import { WriteStoryButton } from './write-story-button';

const renderButton = (user: { id: string } | null) => {
  const Stub = createRoutesStub([
    {
      id: 'root',
      path: '/',
      Component: WriteStoryButton,
      loader: () => ({ user }),
    },
  ]);

  render(<Stub initialEntries={['/']} />);
};

describe('WriteStoryButton', () => {
  it('로그인했으면 글쓰기 페이지로 간다', async () => {
    renderButton({ id: 'u1' });

    expect(await screen.findByRole('link', { name: '글쓰기' })).toHaveAttribute(
      'href',
      '/stories/new',
    );
  });

  it('로그인하지 않았으면 로그인 페이지로 간다', async () => {
    renderButton(null);

    expect(await screen.findByRole('link', { name: '글쓰기' })).toHaveAttribute(
      'href',
      '/sign-in',
    );
  });
});
