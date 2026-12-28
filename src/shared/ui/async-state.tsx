import { Spinner } from '@sehee-design/react';
import React from 'react';
import * as styles from './async-state.css';

type AsyncStateProps = {
  isPending: boolean;
  isError: boolean;
  isEmpty?: boolean;
  error?: React.ReactNode;
  empty?: React.ReactNode;
  children: React.ReactNode;
};

export const AsyncState = ({
  isPending,
  isError,
  isEmpty,
  error,
  empty,
  children,
}: AsyncStateProps) => {
  if (isPending) {
    return <Spinner size="lg" className={styles.spinner} />;
  }

  if (isError) {
    return error ?? null;
  }

  if (isEmpty) {
    return empty ?? null;
  }

  return children;
};
