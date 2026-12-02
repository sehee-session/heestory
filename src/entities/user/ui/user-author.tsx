import { Link } from 'react-router';
import type { User } from '../model/entity';
import { PATHS } from '~/shared/constants';
import * as styles from './user-author.css';

type UserAuthorProps = Pick<User, 'username' | 'avatarUrl'>;

export const UserAuthor = ({ username, avatarUrl }: UserAuthorProps) => (
  <Link to={PATHS.USERS.DETAIL(username)} className={styles.author}>
    {avatarUrl ? (
      <img className={styles.avatar} src={avatarUrl} alt="" />
    ) : (
      <span className={styles.avatarFallback} aria-hidden="true">
        {username?.charAt(0).toUpperCase()}
      </span>
    )}
    <span className={styles.username}>{username}</span>
  </Link>
);
