export const IMAGE_UPLOAD = {
  MAX_SIZE: 5 * 1024 * 1024,
  MAX_REQUEST_SIZE: 5 * 1024 * 1024 + 64 * 1024,
  TYPES: {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
  },
  URL_PREFIX: '/images/',
  URL_PATTERN: /^\/images\/[A-Za-z0-9-]+\/[0-9a-f-]{36}\.(jpg|png|webp|gif)$/,
  FIELD: 'file',
} as const;

export type ImageMimeType = keyof typeof IMAGE_UPLOAD.TYPES;

export const IMAGE_ERROR = {
  FILE_REQUIRED: {
    status: 400,
    message: '업로드할 이미지 파일이 필요합니다.',
  },
  INVALID_TYPE: {
    status: 400,
    message: 'JPEG, PNG, WebP, GIF 이미지만 올릴 수 있습니다.',
  },
  TOO_LARGE: {
    status: 413,
    message: '이미지는 5MB까지 올릴 수 있습니다.',
  },
} as const;
