import { Avatar, Typography } from '@sehee-design/react';
import { Link } from 'react-router';
import type { User } from '../model/entity';
import { PATHS } from '~/shared/constants';
import * as styles from './user-author.css';

type UserAuthorProps = Pick<User, 'username' | 'avatarUrl'>;

export const UserAuthor = ({ username, avatarUrl }: UserAuthorProps) => (
  <Link to={PATHS.USERS.DETAIL(username)} className={styles.author}>
    <Avatar name={username} src={avatarUrl} size="sm" aria-hidden />
    <Typography as="span" variant="small" className={styles.username}>
      {username}
    </Typography>
  </Link>
);
