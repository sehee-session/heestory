import { globalStyle, style } from '@vanilla-extract/css';
import { vars } from '../styles';
import { root } from './md-viewer.css';

export const toc = style({
  position: 'fixed',
  top: '6rem',
  left: 'calc(50% + 400px)',
  width: '200px',
  maxHeight: 'calc(100vh - 8rem)',
  overflowY: 'auto',

  '@media': {
    'screen and (max-width: 1200px)': {
      display: 'none',
    },
  },
});

globalStyle(
  `${root} h1, ${root} h2, ${root} h3, ${root} h4, ${root} h5, ${root} h6`,
  { scrollMarginTop: `calc(${vars.size['3xl']} + ${vars.spacing.md})` },
);
