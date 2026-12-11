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
    <header className={styles.header}>
      <div className={styles.logo}>
        <Link to="/" aria-label="홈" className={styles.home}>
          ~/
        </Link>
        {text}
      </div>
      <div className={styles.actions}>
        <ColorModeToggle />
        {actions}
      </div>
    </header>
  );
};
