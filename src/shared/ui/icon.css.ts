import { styleVariants } from '@vanilla-extract/css';

export const size = styleVariants(
  { 14: 14, 20: 20, 24: 24, 48: 48 },
  (pixel) => ({ width: pixel, height: pixel }),
);
