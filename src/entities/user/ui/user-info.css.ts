import { style } from '@vanilla-extract/css';
import { vars } from '~/shared/styles';

export const root = style({
  padding: vars.spacing.md,
});

export const linkedRoot = style([
  root,
  {
    position: 'relative',
  },
]);

export const content = style({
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
