import { style } from '@vanilla-extract/css';
import { vars } from '~/shared/styles';

export const root = style({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
});

export const card = style({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  overflow: 'hidden',
  color: 'inherit',
  textDecoration: 'none',

  selectors: {
    '&:focus-visible': {
      outline: `2px solid ${vars.color.accent}`,
      outlineOffset: '3px',
    },
  },
});

export const content = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.spacing.sm,
  padding: vars.spacing.md,
});

export const title = style({
  display: '-webkit-box',
  overflow: 'hidden',
  color: vars.color.text,
  fontSize: vars.fontSize.lg,
  fontWeight: vars.fontWeight.bold,
  lineHeight: 1.4,
  WebkitLineClamp: 1,
  WebkitBoxOrient: 'vertical',
});

export const summary = style({
  display: '-webkit-box',
  overflow: 'hidden',
  color: vars.color.textDim,
  fontSize: vars.fontSize.sm,
  lineHeight: 1.6,
  WebkitLineClamp: 2,
  WebkitBoxOrient: 'vertical',
});

export const meta = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.spacing.sm,
  padding: `0 ${vars.spacing.md} ${vars.spacing.md}`,
  color: vars.color.textDim,
  fontSize: vars.fontSize.xs,
});

export const date = style({
  marginLeft: 'auto',
  color: vars.color.textDim,
  fontSize: vars.fontSize.xs,
});
