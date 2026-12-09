import { style } from '@vanilla-extract/css';
import { vars } from '~/shared/styles';

export const list = style({
  padding: vars.spacing.md,
  display: 'flex',
  flexDirection: 'column',
});
