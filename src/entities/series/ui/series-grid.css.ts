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
  display: 'block',
  color: 'inherit',
  textDecoration: 'none',

  selectors: {
    '&:focus-visible': {
      outline: `2px solid ${vars.color.accent}`,
      outlineOffset: '3px',
    },
  },
});
