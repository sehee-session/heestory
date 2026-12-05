import { style } from '@vanilla-extract/css';
import { vars } from '~/shared/styles';

export const form = style({
  width: '100%',
  display: 'grid',
  gridTemplateColumns: '160px minmax(0, 1fr)',
  gap: vars.spacing.md,
  alignItems: 'start',
  '@media': {
    'screen and (max-width: 600px)': {
      gridTemplateColumns: '1fr',
    },
  },
});

export const fields = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.spacing.sm,
});

export const error = style({
  margin: 0,
  color: vars.color.error,
  fontSize: vars.fontSize.sm,
});

export const actions = style({
  display: 'flex',
  gap: vars.spacing.sm,
  justifyContent: 'flex-end',
});
