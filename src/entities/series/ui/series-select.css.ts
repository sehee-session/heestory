import { style } from '@vanilla-extract/css';
import { vars } from '~/shared/styles';

export const container = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.spacing.sm,
  flexWrap: 'wrap',
});

export const hint = style({
  margin: 0,
  color: vars.color.textDim,
  fontSize: vars.fontSize.sm,
});
