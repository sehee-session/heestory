import type { User } from '../model/entity';
import * as styles from './user-avatar.css';

type UserAvatarProps = Pick<User, 'username' | 'avatarUrl'>;

// 이미지만 그린다. 링크·버튼 안에 넣어 쓰므로 자체 링크를 두지 않는다(링크 안 링크는 HTML 규칙 위반).
// 이름은 감싸는 링크·버튼의 aria-label이 맡으므로 이미지는 장식으로 둔다.
export const UserAvatar = ({ username, avatarUrl }: UserAvatarProps) =>
  avatarUrl ? (
    <img className={styles.avatar} src={avatarUrl} alt="" />
  ) : (
    <span className={styles.avatarFallback} aria-hidden="true">
      {username?.charAt(0).toUpperCase()}
    </span>
  );
