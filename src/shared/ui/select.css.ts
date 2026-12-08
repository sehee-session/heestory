import { style } from '@vanilla-extract/css';
import { vars } from '../styles';

export const label = style({
  color: vars.color.textDim,
  fontSize: vars.fontSize.sm,
});

export const trigger = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: vars.spacing.sm,
  width: '100%',
  padding: vars.spacing.sm,

  border: 'none',
  borderBottom: `2px solid ${vars.color.border}`,
  outline: 'none',
  background: 'transparent',

  color: vars.color.text,
  fontSize: vars.fontSize.lg,
  fontFamily: 'inherit',
  cursor: 'pointer',

  selectors: {
    '&:focus-visible, &[data-popup-open]': {
      borderBottomColor: vars.color.accent,
    },
    '&[data-disabled]': {
      cursor: 'not-allowed',
      color: vars.color.textDim,
    },
  },
});

export const value = style({
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  selectors: {
    '&[data-placeholder]': {
      color: vars.color.textDim,
    },
  },
});

export const icon = style({
  display: 'flex',
  color: vars.color.textDim,
  transition: 'transform 150ms ease',
  selectors: {
    '[data-popup-open] > &': {
      transform: 'rotate(180deg)',
    },
  },
});

export const positioner = style({
  zIndex: 10,
  outline: 'none',
});

export const popup = style({
  minWidth: 'var(--anchor-width)',
  maxWidth: 'var(--available-width)',
  maxHeight: 'var(--available-height)',
  overflowY: 'auto',
  padding: vars.spacing.xs,

  backgroundColor: vars.color.bg,
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius.md,
  boxShadow: vars.shadow.md,
  outline: 'none',
});

export const list = style({
  outline: 'none',
});

export const item = style({
  display: 'grid',
  gridTemplateColumns: '1rem minmax(0, 1fr)',
  alignItems: 'center',
  gap: vars.spacing.sm,
  padding: `${vars.spacing.xs} ${vars.spacing.sm}`,

  borderRadius: vars.radius.sm,
  color: vars.color.text,
  fontSize: vars.fontSize.md,
  cursor: 'pointer',
  outline: 'none',
  userSelect: 'none',

  selectors: {
    '&[data-highlighted]': {
      backgroundColor: vars.color.surface,
    },
    '&[data-selected]': {
      color: vars.color.accent,
    },
    '&[data-disabled]': {
      cursor: 'not-allowed',
      opacity: 0.5,
    },
  },
});

export const itemIndicator = style({
  gridColumn: 1,
  display: 'flex',
});

export const itemText = style({
  gridColumn: 2,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});
