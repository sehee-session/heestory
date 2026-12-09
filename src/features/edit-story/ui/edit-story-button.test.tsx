import { render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { describe, expect, it } from 'vitest';

import { EditStoryButton } from './edit-story-button';

const renderButton = (user: { id: string } | null) => {
  const Stub = createRoutesStub([
    {
      id: 'root',
      path: '/',
      Component: () => <EditStoryButton id="s1" />,
      loader: () => ({ user }),
    },
  ]);

  render(<Stub initialEntries={['/']} />);
};

describe('EditStoryButton', () => {
  it('로그인했으면 그 글의 수정 페이지로 간다', async () => {
    renderButton({ id: 'u1' });

    expect(
      await screen.findByRole('link', { name: '글 수정하기' }),
    ).toHaveAttribute('href', '/stories/s1/edit');
  });

  it('로그인하지 않았으면 로그인 페이지로 간다', async () => {
    renderButton(null);

    expect(
      await screen.findByRole('link', { name: '글 수정하기' }),
    ).toHaveAttribute('href', '/sign-in');
  });
});
