import { style } from '@vanilla-extract/css';
import { vars } from '~/shared/styles';

export const form = style({
  padding: vars.spacing.md,
});

export const helper = style({
  flex: 1,
  minWidth: 0,
});

export const title = style({
  fontSize: vars.fontSize['2xl'],
});

export const image = style({
  paddingTop: vars.spacing.sm,
});
