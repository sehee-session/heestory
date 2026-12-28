import { style } from '@vanilla-extract/css';
import { vars } from '~/shared/styles';

export const form = style({
  padding: vars.spacing.md,
  display: 'flex',
  flexDirection: 'column',
  gap: vars.spacing.md,
});

export const toolbar = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.spacing.md,
});

export const helper = style({
  flex: 1,
  minWidth: 0,
});

export const title = style({
  fontSize: vars.fontSize['2xl'],
});
