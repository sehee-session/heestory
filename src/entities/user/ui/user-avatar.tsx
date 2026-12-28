import { Avatar } from '@sehee-design/react';
import type { User } from '../model/entity';

type UserAvatarProps = Pick<User, 'username' | 'avatarUrl'>;

export const UserAvatar = ({ username, avatarUrl }: UserAvatarProps) => (
  <Avatar name={username} src={avatarUrl} size="sm" aria-hidden />
);
