import { style } from '@vanilla-extract/css';
import { vars } from '~/shared/styles';

export const card = style({
  display: 'grid',
  gridTemplateColumns: '96px minmax(0, 1fr)',
  gap: vars.spacing.md,
  alignItems: 'center',
  padding: vars.spacing.md,
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius.md,
  background: vars.color.surface,
});

export const thumbnail = style({
  display: 'block',
  width: '100%',
  aspectRatio: '16 / 10',
  objectFit: 'cover',
  borderRadius: vars.radius.sm,
});

export const content = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.spacing.xs,
});

export const title = style({
  margin: 0,
  overflow: 'hidden',
  color: vars.color.text,
  fontSize: vars.fontSize.lg,
  fontWeight: vars.fontWeight.bold,
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});

export const count = style({
  color: vars.color.textDim,
  fontSize: vars.fontSize.sm,
});

export const actions = style({
  gridColumn: '1 / -1',
  display: 'flex',
  flexWrap: 'wrap',
  gap: vars.spacing.sm,
  justifyContent: 'flex-end',
});
