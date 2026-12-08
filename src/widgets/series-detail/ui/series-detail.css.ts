import { style } from '@vanilla-extract/css';
import { vars } from '~/shared/styles';

export const root = style({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
});

export const header = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.spacing.sm,
  padding: vars.spacing.md,
});

export const thumbnail = style({
  display: 'block',
  width: '100%',
  aspectRatio: '16 / 10',
  objectFit: 'cover',
});

export const titleRow = style({
  display: 'flex',
  alignItems: 'start',
  justifyContent: 'space-between',
  gap: vars.spacing.sm,
});

export const title = style({
  margin: 0,
});

export const info = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.spacing.sm,
});

export const order = style({
  marginLeft: 'auto',
  fontSize: vars.fontSize.sm,
});

export const count = style({
  color: vars.color.textDim,
  fontSize: vars.fontSize.xs,
});

export const list = style({
  display: 'flex',
  flexDirection: 'column',
  padding: vars.spacing.md,
});

export const number = style({
  color: vars.color.textDim,
  fontSize: vars.fontSize.xs,
  fontWeight: vars.fontWeight.bold,
});
