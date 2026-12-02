// 이미지 업로드 규칙. 서버 검사와 브라우저 미리 확인이 같은 값을 쓴다.
export const IMAGE_UPLOAD = {
  // 한 장 최대 크기 (5MB)
  MAX_SIZE: 5 * 1024 * 1024,
  // multipart 요청에는 파일 말고도 경계·헤더가 붙어서 요청 전체 크기는 조금 더 여유를 둔다
  MAX_REQUEST_SIZE: 5 * 1024 * 1024 + 64 * 1024,
  // 허용하는 형식과 저장할 때 쓰는 확장자
  TYPES: {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
  },
  // 업로드한 이미지를 돌려주는 주소의 앞부분 (GET /images/*)
  URL_PREFIX: '/images/',
  // 업로드 API가 만드는 주소 모양: /images/{userId}/{uuid}.{ext}
  URL_PATTERN: /^\/images\/[A-Za-z0-9-]+\/[0-9a-f-]{36}\.(jpg|png|webp|gif)$/,
  // FormData에서 파일을 담는 필드 이름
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
