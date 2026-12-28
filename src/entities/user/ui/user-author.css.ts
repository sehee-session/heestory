import { style } from '@vanilla-extract/css';
import { vars } from '~/shared/styles';

export const author = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: vars.spacing.sm,
  color: vars.color.text,
  textDecoration: 'none',
});

export const username = style({
  fontSize: vars.fontSize.sm,
  fontWeight: vars.fontWeight.medium,
});
