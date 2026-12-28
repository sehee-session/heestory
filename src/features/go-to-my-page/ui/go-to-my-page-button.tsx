import { buttonClassName } from '@sehee-design/react';
import { Link } from 'react-router';
import { UserAvatar, useAuth } from '~/entities/user';
import { PATHS } from '~/shared/constants';

export const GoToMyPageButton = () => {
  const { isAuthenticated, user } = useAuth();
  const username = user?.user_metadata?.user_name;

  if (!isAuthenticated || !username) return null;

  return (
    <Link
      className={buttonClassName({ variant: 'icon' })}
      aria-label="내 페이지"
      to={PATHS.USERS.DETAIL(username)}
    >
      <UserAvatar
        username={username}
        avatarUrl={user.user_metadata?.avatar_url ?? ''}
      />
    </Link>
  );
};
