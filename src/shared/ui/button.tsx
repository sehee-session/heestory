import { Button as BaseButton } from '@base-ui/react/button';
import React from 'react';
import { Link } from 'react-router';
import { buttonVariants } from './button.css';

type ButtonVariant = keyof typeof buttonVariants;

type StyleProps = {
  variant?: ButtonVariant;
  className?: string;
};

type NativeButtonProps = Omit<
  React.ComponentProps<typeof BaseButton>,
  'className' | 'render'
> &
  StyleProps & {
    to?: never;
  };

type LinkButtonProps = Omit<React.ComponentProps<typeof Link>, 'className'> &
  StyleProps & {
    to: React.ComponentProps<typeof Link>['to'];
  };

type ButtonProps = NativeButtonProps | LinkButtonProps;

const mergeClassName = (variant: ButtonVariant, className?: string) =>
  [buttonVariants[variant], className].filter(Boolean).join(' ');

export const Button = (props: ButtonProps) => {
  if (props.to !== undefined) {
    const { variant = 'primary', className, ...linkProps } = props;

    return (
      <Link {...linkProps} className={mergeClassName(variant, className)} />
    );
  }

  const { variant = 'primary', className, ...buttonProps } = props;

  return (
    <BaseButton
      {...buttonProps}
      className={mergeClassName(variant, className)}
    />
  );
};
