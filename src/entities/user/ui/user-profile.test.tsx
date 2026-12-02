import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { UserAuthor } from './user-author';
import { UserAvatar } from './user-avatar';
import { UserInfo } from './user-info';

const withRouter = (ui: React.ReactNode) =>
  render(<MemoryRouter>{ui}</MemoryRouter>);

describe('UserAuthor', () => {
  it('프로필로 가는 링크에 아바타와 이름을 보여준다', () => {
    withRouter(
      <UserAuthor username="hee" avatarUrl="https://cdn.test/hee.png" />,
    );

    const link = screen.getByRole('link', { name: 'hee' });
    expect(link).toHaveAttribute('href', '/users/hee');
    expect(link.querySelector('img')).toHaveAttribute(
      'src',
      'https://cdn.test/hee.png',
    );
  });

  it('아바타가 없으면 이름 첫 글자를 대문자로 보여준다', () => {
    withRouter(<UserAuthor username="hee" avatarUrl={null} />);

    const link = screen.getByRole('link');
    expect(link.querySelector('img')).toBeNull();
    expect(link).toHaveTextContent('Hhee');
  });
});

describe('UserAvatar', () => {
  it('이름이 들어간 alt로 아바타를 보여준다', () => {
    withRouter(
      <UserAvatar username="hee" avatarUrl="https://cdn.test/hee.png" />,
    );

    expect(screen.getByRole('link')).toHaveAttribute('href', '/users/hee');
    expect(screen.getByAltText("hee's avatar")).toHaveAttribute(
      'src',
      'https://cdn.test/hee.png',
    );
  });

  it('아바타가 없으면 첫 글자만 보여준다', () => {
    withRouter(<UserAvatar username="hee" avatarUrl={null} />);

    expect(screen.getByRole('link')).toHaveTextContent(/^H$/);
  });
});

describe('UserInfo', () => {
  it('이름과 자기소개, actions를 보여준다', () => {
    render(
      <UserInfo
        username="hee"
        avatarUrl="https://cdn.test/hee.png"
        intro="프론트엔드 개발자"
        actions={<button type="button">편집</button>}
      />,
    );

    expect(screen.getByRole('heading', { name: 'hee' })).toBeInTheDocument();
    expect(screen.getByText('프론트엔드 개발자')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '편집' })).toBeInTheDocument();
  });

  it.each([null, ''])('자기소개가 %j 이면 안내 문구를 보여준다', (intro) => {
    render(<UserInfo username="hee" intro={intro} />);

    expect(screen.getByText('자기소개가 없습니다.')).toBeInTheDocument();
  });

  it('아바타가 없으면 빈 이미지 대신 이름 첫 글자를 보여준다', () => {
    const { container } = render(<UserInfo username="hee" avatarUrl={null} />);

    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByText('H')).toBeInTheDocument();
  });

  it('아바타가 있으면 이미지를 보여준다', () => {
    const { container } = render(
      <UserInfo username="hee" avatarUrl="https://cdn.test/hee.png" />,
    );

    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      'https://cdn.test/hee.png',
    );
  });
});
