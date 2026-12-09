import { style } from '@vanilla-extract/css';
import { vars } from '~/shared/styles';

export const root = style({
  width: '100%',
  padding: vars.spacing.md,
});

export const header = style({
  display: 'flex',
  flexDirection: 'row',
  gap: vars.spacing.sm,
  alignItems: 'start',
  justifyContent: 'space-between',
});

export const actions = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.spacing.sm,
  flexDirection: 'row',
});

export const date = style({
  color: vars.color.textDim,
  fontSize: vars.fontSize.xs,
  textAlign: 'end',
});
