import { Appbar } from '@sehee-design/react';
import React from 'react';
import { Link } from 'react-router';
import { ColorModeToggle } from './color-mode';
import * as styles from './header.css';

type HeaderProps = {
  text: string;
  actions?: React.ReactNode;
};

export const Header = ({ text, actions }: HeaderProps) => {
  return (
    <Appbar.Root hideOnScroll>
      <Appbar.Leading className={styles.logo}>
        <Link to="/" aria-label="홈" className={styles.home}>
          ~/
        </Link>
        <Appbar.Title>{text}</Appbar.Title>
      </Appbar.Leading>
      <Appbar.Actions>
        <ColorModeToggle />
        {actions}
      </Appbar.Actions>
    </Appbar.Root>
  );
};
