import { style } from '@vanilla-extract/css';
import { vars } from '~/shared/styles';

export const main = style({
  padding: vars.spacing.md,
});

export const section = style({
  width: '100%',
});
