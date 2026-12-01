import type { StoryAuthor } from '~/entities/story';
import * as styles from './user-info.css';

type UserInfoProps = Partial<
  Pick<StoryAuthor, 'username' | 'avatarUrl' | 'intro'>
>;

export const UserInfo = ({
  username,
  avatarUrl,
  intro,
  actions,
}: UserInfoProps & { actions?: React.ReactNode }) => (
  <section className={styles.root}>
    {avatarUrl ? (
      <img className={styles.avatar} src={avatarUrl} alt="" />
    ) : (
      <span className={styles.avatarFallback} aria-hidden="true">
        {username?.charAt(0).toUpperCase()}
      </span>
    )}
    <div className={styles.content}>
      <h2>{username} </h2>
      <p className={styles.intro}>{intro || '자기소개가 없습니다.'}</p>
    </div>
    {actions && <div className={styles.actions}>{actions}</div>}
  </section>
);
