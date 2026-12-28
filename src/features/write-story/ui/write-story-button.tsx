import { buttonClassName } from '@sehee-design/react';
import { Link } from 'react-router';
import { PATHS } from '~/shared/constants';
import { useAuth } from '~/entities/user';
import { Icon } from '~/shared/ui';

export const WriteStoryButton = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Link
      className={buttonClassName({ variant: 'icon' })}
      aria-label="글쓰기"
      to={isAuthenticated ? PATHS.STORY.WRITE : PATHS.AUTH.SIGN_IN}
    >
      <Icon icon="write" size={16} />
    </Link>
  );
};
