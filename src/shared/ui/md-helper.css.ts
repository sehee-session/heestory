import { style } from '@vanilla-extract/css';
import { vars } from '../styles';

export const container = style({
  width: '100%',
  padding: `${vars.spacing.sm} 0`,
});

export const group = style({
  selectors: {
    '&:not(:last-child)': {
      paddingRight: vars.spacing.md,
      borderRight: `1px solid ${vars.color.border}`,
    },
  },
});

export const headingSelect = style({
  minWidth: '6rem',
  border: 'none',
  background: 'transparent',
  fontSize: vars.fontSize.sm,
  fontWeight: vars.fontWeight.medium,
  cursor: 'pointer',

  ':hover': {
    background: vars.color.surface,
  },
});

export const footnoteIcon = style({
  fontSize: vars.fontSize.lg,
  fontWeight: vars.fontWeight.semibold,
  lineHeight: 1,
});
