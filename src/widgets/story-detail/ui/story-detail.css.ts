import { style } from '@vanilla-extract/css';
import { vars } from '~/shared/styles';

export const root = style({
  width: '100%',
  padding: vars.spacing.md,
});

export const date = style({
  color: vars.color.textDim,
  fontSize: vars.fontSize.xs,
  textAlign: 'end',
});
