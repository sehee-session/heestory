import { Avatar, HStack, VStack, Typography } from '@sehee-design/react';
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
  <HStack
    as="section"
    gap="lg"
    align="start"
    className={linkToProfile ? styles.linkedRoot : styles.root}
  >
    <Avatar name={username ?? ''} src={avatarUrl} size="lg" aria-hidden />
    <VStack gap="xs" className={styles.content}>
      <h2>
        {linkToProfile && username ? (
          <Link to={PATHS.USERS.DETAIL(username)} className={styles.link}>
            {username}
          </Link>
        ) : (
          username
        )}
      </h2>
      <Typography variant="small" as="p" color="dim">
        {intro || '자기소개가 없습니다.'}
      </Typography>
    </VStack>
    {actions && (
      <HStack gap="sm" align="stretch">
        {actions}
      </HStack>
    )}
  </HStack>
);
