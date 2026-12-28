import { style } from '@vanilla-extract/css';
import { vars } from '~/shared/styles';

export const picker = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.spacing.sm,
});

export const input = style({
  position: 'absolute',
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0,
});

const placeholder = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: vars.spacing.sm,
  width: '100%',
  padding: `${vars.spacing['2xl']} ${vars.spacing.md}`,
  border: `1px dashed ${vars.color.border}`,
  borderRadius: vars.radius.md,
  background: vars.color.surface,
  color: vars.color.textDim,
  fontSize: vars.fontSize.sm,
});

export const uploading = placeholder;

export const spinner = style({
  color: vars.color.accent,
});

export const empty = style([
  placeholder,
  {
    cursor: 'pointer',
    transition: 'border-color 150ms ease, color 150ms ease',
    ':hover': {
      borderColor: vars.color.accent,
      color: vars.color.accent,
    },
    ':focus-visible': {
      outline: `2px solid ${vars.color.accent}`,
      outlineOffset: '3px',
    },
  },
]);

export const image = style({
  display: 'block',
  width: '100%',
  aspectRatio: '16 / 9',
  objectFit: 'cover',
  borderRadius: vars.radius.md,
});

export const actions = style({
  display: 'flex',
  gap: vars.spacing.sm,
});
