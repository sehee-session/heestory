import { style } from '@vanilla-extract/css';
import { vars } from '~/shared/styles';

export const picker = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.spacing.sm,
});

// 파일 선택 창은 버튼으로 연다. input은 보이지 않게 두되 스크린 리더와 테스트에서는 찾을 수 있게 한다.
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

// 비어 있을 때와 업로드 중일 때는 낮은 띠로 보여줘서 제목·본문 자리를 덜 차지한다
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

// 썸네일이 있을 때는 목록·상세 썸네일(StoryThumbnail)과 같은 16:10 비율로 보여준다
export const image = style({
  display: 'block',
  width: '100%',
  aspectRatio: '16 / 10',
  objectFit: 'cover',
  borderRadius: vars.radius.md,
});

export const actions = style({
  display: 'flex',
  gap: vars.spacing.sm,
});
