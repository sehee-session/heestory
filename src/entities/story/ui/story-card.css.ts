import { style } from '@vanilla-extract/css';
import { vars } from '~/shared/styles';

export const link = style({
  display: 'flex',
  flexDirection: 'column',
  textDecoration: 'none',

  selectors: {
    '&:focus-visible': {
      outline: `2px solid ${vars.color.accent}`,
      outlineOffset: '-2px',
    },
  },
});

export const date = style({
  marginLeft: 'auto',
});
