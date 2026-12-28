import { style } from '@vanilla-extract/css';
import { vars } from '~/shared/styles';

export const list = style({
  padding: vars.spacing.md,
  display: 'flex',
  flexDirection: 'column',
});

export const tabs = style({
  width: '100%',
  padding: vars.spacing.md,
});

export const tab = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.spacing.sm,
});
