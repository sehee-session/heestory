import { Icon as SeheeIcon, type IconName } from '@sehee-design/react';
import * as styles from './icon.css';

type IconProps = Omit<React.ComponentProps<'svg'>, 'children'> & {
  icon: IconName;
  size?: keyof typeof styles.size;
};

export const Icon = ({ icon, size, className, ...props }: IconProps) => (
  <SeheeIcon
    icon={icon}
    className={[size && styles.size[size], className].filter(Boolean).join(' ')}
    {...props}
  />
);
