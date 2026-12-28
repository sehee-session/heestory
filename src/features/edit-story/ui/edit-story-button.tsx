import { buttonClassName } from '@sehee-design/react';
import { Link } from 'react-router';
import { PATHS } from '~/shared/constants';
import { useAuth } from '~/entities/user';
import { Icon } from '~/shared/ui';

export const EditStoryButton = ({ id }: { id: string }) => {
  const { isAuthenticated } = useAuth();

  return (
    <Link
      className={buttonClassName({ variant: 'icon' })}
      aria-label="글 수정하기"
      to={isAuthenticated ? PATHS.STORY.EDIT(id) : PATHS.AUTH.SIGN_IN}
    >
      <Icon icon="edit" size={16} />
    </Link>
  );
};
