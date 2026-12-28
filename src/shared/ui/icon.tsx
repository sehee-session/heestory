import { Icon as SeheeIcon, type IconName } from '@sehee-design/react';
import * as styles from './icon.css';

type IconProps = Omit<React.ComponentProps<'svg'>, 'children'> & {
  icon: IconName;
  size?: keyof typeof styles.size;
};

export const Icon = ({ icon, size = 24, className, ...props }: IconProps) => {
  return (
    <SeheeIcon
      icon={icon}
      className={
        className ? `${styles.size[size]} ${className}` : styles.size[size]
      }
      {...props}
    />
  );
};
