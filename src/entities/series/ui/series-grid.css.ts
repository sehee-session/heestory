import { style } from '@vanilla-extract/css';
import { vars } from '~/shared/styles';

export const grid = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
  gap: vars.spacing.md,
  margin: 0,
  padding: vars.spacing.md,
  listStyle: 'none',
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

export const thumbnail = style({
  display: 'block',
  width: '100%',
  aspectRatio: '16 / 10',
  objectFit: 'cover',
  overflow: 'hidden',
});

export const content = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.spacing.xs,
  padding: `${vars.spacing.sm} 0`,
});

export const title = style({
  display: '-webkit-box',
  margin: 0,
  overflow: 'hidden',
  color: vars.color.text,
  fontSize: vars.fontSize.lg,
  fontWeight: vars.fontWeight.bold,
  lineHeight: 1.4,
  WebkitLineClamp: 1,
  WebkitBoxOrient: 'vertical',
});

export const count = style({
  color: vars.color.textDim,
  fontSize: vars.fontSize.xs,
});
