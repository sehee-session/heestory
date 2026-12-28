import { style } from '@vanilla-extract/css';
import { vars } from '~/shared/styles';

export const actions = style({
  color: vars.color.text,
  fontSize: vars.fontSize.md,
});
