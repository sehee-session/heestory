import { z } from 'zod';

export const SERIES_TITLE_MAX_LENGTH = 100;

export const seriesTitleSchema = z
  .string()
  .trim()
  .min(1)
  .max(SERIES_TITLE_MAX_LENGTH);

export const SERIES_TITLE_ERROR = `제목은 1~${SERIES_TITLE_MAX_LENGTH}자로 입력해 주세요.`;
