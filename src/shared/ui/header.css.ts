import { style } from '@vanilla-extract/css';
import { vars } from '~/shared/styles';

export const logo = style({
  gap: 0,
  fontSize: vars.fontSize.xl,
  fontWeight: vars.fontWeight.bold,
  letterSpacing: '-0.04em',
});

export const home = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: 24,
  minHeight: 24,
  padding: '0 3px',
  margin: '0 -3px',
});
