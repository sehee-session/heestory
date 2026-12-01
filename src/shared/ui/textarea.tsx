import React from 'react';
import * as styles from './textarea.css';

export const Textarea = ({
  className,
  ...props
}: React.ComponentProps<'textarea'>) => (
  <textarea
    {...props}
    className={[styles.container, className].filter(Boolean).join(' ')}
  />
);
