import type React from 'react';
import * as styles from './visually-hidden.css';

// 입력칸 이름, 화면 제목처럼 보이지 않아도 읽혀야 하는 글자에 쓴다.
export const VisuallyHidden = ({
  className,
  ...props
}: React.ComponentProps<'span'>) => (
  <span
    {...props}
    className={[styles.visuallyHidden, className].filter(Boolean).join(' ')}
  />
);
