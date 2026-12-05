import { style } from '@vanilla-extract/css';
import { vars } from '~/shared/styles';

// StoryCard와 같은 글씨·여백, 배치만 가로: 왼쪽 표지, 오른쪽 제목과 정보
export const card = style({
  display: 'grid',
  gridTemplateColumns: '160px minmax(0, 1fr)',
  alignItems: 'center',
  width: '100%',
  overflow: 'hidden',
  '@media': {
    'screen and (max-width: 600px)': {
      gridTemplateColumns: '112px minmax(0, 1fr)',
    },
  },
});

export const thumbnail = style({
  display: 'block',
  width: '100%',
  aspectRatio: '16 / 10',
  objectFit: 'cover',
  overflow: 'hidden',
});

export const content = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.spacing.sm,
  padding: vars.spacing.md,
});

export const title = style({
  display: '-webkit-box',
  margin: 0,
  overflow: 'hidden',
  color: vars.color.text,
  fontSize: vars.fontSize.lg,
  fontWeight: vars.fontWeight.bold,
  lineHeight: 1.4,
  WebkitLineClamp: 1,
  WebkitBoxOrient: 'vertical',
});

export const count = style({
  color: vars.color.textDim,
  fontSize: vars.fontSize.xs,
});

export const actions = style({
  gridColumn: '1 / -1',
  display: 'flex',
  flexWrap: 'wrap',
  gap: vars.spacing.sm,
  justifyContent: 'flex-end',
  paddingTop: vars.spacing.sm,
});
