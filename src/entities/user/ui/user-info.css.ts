import { style } from '@vanilla-extract/css';
import { vars } from '~/shared/styles';

export const root = style({
  display: 'flex',
  alignItems: 'start',
  gap: vars.spacing.lg,
  padding: vars.spacing.md,
});

export const linkedRoot = style([
  root,
  {
    position: 'relative',
  },
]);

export const content = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.spacing.xs,
  flex: 1,
});

export const link = style({
  color: 'inherit',
  textDecoration: 'none',
  selectors: {
    '&::after': {
      content: '""',
      position: 'absolute',
      inset: 0,
    },
    [`${linkedRoot}:hover &`]: { textDecoration: 'underline' },
  },
});

export const intro = style({
  fontSize: vars.fontSize.sm,
  color: vars.color.textDim,
  lineHeight: 1.5,
});

export const actions = style({
  display: 'flex',
  gap: vars.spacing.sm,
  flexDirection: 'row',
});
