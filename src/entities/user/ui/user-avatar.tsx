import type { User } from '../model/entity';
import * as styles from './user-avatar.css';

type UserAvatarProps = Pick<User, 'username' | 'avatarUrl'>;

export const UserAvatar = ({ username, avatarUrl }: UserAvatarProps) =>
  avatarUrl ? (
    <img className={styles.avatar} src={avatarUrl} alt="" />
  ) : (
    <span className={styles.avatarFallback} aria-hidden="true">
      {username?.charAt(0).toUpperCase()}
    </span>
  );
