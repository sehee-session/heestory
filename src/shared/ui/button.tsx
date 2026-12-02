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

// to가 있으면 페이지를 옮기는 링크다. 버튼 전용 속성(disabled 등)은 받지 않는다.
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

    // Base UI Button에 링크를 render하면 role="button"이 붙어 화면 읽기 프로그램이 "버튼"으로 읽는다.
    // 이동은 링크로 읽혀야 하므로 Link를 직접 그리고 모양만 버튼 클래스를 쓴다.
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
