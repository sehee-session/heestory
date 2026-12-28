import { style } from '@vanilla-extract/css';
import { vars } from '~/shared/styles';

export const main = style({
  padding: vars.spacing.md,
});

export const list = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.spacing.md,
  margin: 0,
  padding: 0,
  listStyle: 'none',
});

export const empty = style({
  color: vars.color.textDim,
  textAlign: 'center',
  padding: vars.spacing.xl,
});

export const section = style({
  paddingBottom: vars.spacing.lg,
  borderBottom: `1px solid ${vars.color.border}`,
});

export const sectionTitle = style({
  margin: 0,
  fontSize: vars.fontSize.lg,
});
