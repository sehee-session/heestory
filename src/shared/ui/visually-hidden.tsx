import type React from 'react';
import * as styles from './visually-hidden.css';

export const VisuallyHidden = ({
  className,
  ...props
}: React.ComponentProps<'span'>) => (
  <span
    {...props}
    className={[styles.visuallyHidden, className].filter(Boolean).join(' ')}
  />
);
