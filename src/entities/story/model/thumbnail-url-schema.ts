import { z } from 'zod';
import { IMAGE_UPLOAD } from '~/shared/constants';

// 썸네일은 업로드 API가 돌려준 우리 주소만 받는다. 다른 사이트 주소나 경로 조작을 막기 위해서다.
// - 값이 없으면(undefined): 생성 시 썸네일 없음, 수정 시 기존 썸네일 유지
// - null: 썸네일 없음 (수정 시 지우기)
export const thumbnailUrlSchema = z
  .string()
  .regex(IMAGE_UPLOAD.URL_PATTERN)
  .nullable()
  .optional();
