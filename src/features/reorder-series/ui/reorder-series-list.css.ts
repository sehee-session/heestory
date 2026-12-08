import { style } from '@vanilla-extract/css';
import { vars } from '~/shared/styles';

export const root = style({
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  gap: vars.spacing.sm,
});

export const list = style({
  display: 'flex',
  flexDirection: 'column',
  margin: 0,
  padding: 0,
  listStyle: 'none',
});

export const item = style({
  display: 'grid',
  gridTemplateColumns: '2em minmax(0, 1fr) auto',
  gap: vars.spacing.sm,
  alignItems: 'center',
  padding: `${vars.spacing.xs} 0`,
  borderBottom: `1px solid ${vars.color.border}`,
});

export const order = style({
  color: vars.color.textDim,
  fontSize: vars.fontSize.sm,
});

export const title = style({
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});

export const moves = style({
  display: 'flex',
});

export const actions = style({
  display: 'flex',
  gap: vars.spacing.sm,
  justifyContent: 'flex-end',
});
