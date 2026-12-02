import { style } from '@vanilla-extract/css';

// 화면에서는 감추고 화면 읽기 프로그램은 읽게 한다.
// display: none·크기 0은 접근성 트리에서 빠지거나 건너뛰어지므로 1px로 두고 잘라낸다.
export const visuallyHidden = style({
  position: 'absolute',
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
  border: 0,
});
