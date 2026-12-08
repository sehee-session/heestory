import { Link } from 'react-router';
import { PATHS } from '~/shared/constants';
import type { User } from '../model/entity';
import * as styles from './user-info.css';

type UserInfoProps = Partial<Pick<User, 'username' | 'avatarUrl' | 'intro'>> & {
  actions?: React.ReactNode;
  linkToProfile?: boolean;
};

export const UserInfo = ({
  username,
  avatarUrl,
  intro,
  actions,
  linkToProfile = false,
}: UserInfoProps) => (
  <section className={linkToProfile ? styles.linkedRoot : styles.root}>
    {avatarUrl ? (
      <img className={styles.avatar} src={avatarUrl} alt="" />
    ) : (
      <span className={styles.avatarFallback} aria-hidden="true">
        {username?.charAt(0).toUpperCase()}
      </span>
    )}
    <div className={styles.content}>
      <h2>
        {linkToProfile && username ? (
          <Link to={PATHS.USERS.DETAIL(username)} className={styles.link}>
            {username}
          </Link>
        ) : (
          username
        )}
      </h2>
      <p className={styles.intro}>{intro || '자기소개가 없습니다.'}</p>
    </div>
    {actions && <div className={styles.actions}>{actions}</div>}
  </section>
);
