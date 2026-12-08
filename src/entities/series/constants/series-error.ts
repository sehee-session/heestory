export const SERIES_ERROR = {
  INVALID_INPUT: {
    status: 400,
    message: '입력한 내용을 확인해주세요.',
  },
  ID_REQUIRED: {
    status: 400,
    message: '시리즈 ID가 필요합니다.',
  },
  NOT_FOUND: {
    status: 404,
    message: '시리즈를 찾을 수 없습니다.',
  },
  CREATE_FAILED: {
    status: 500,
    message: '시리즈 저장에 실패했습니다.',
  },
  UPDATE_FAILED: {
    status: 500,
    message: '시리즈 수정에 실패했습니다.',
  },
  DELETE_FAILED: {
    status: 500,
    message: '시리즈 삭제에 실패했습니다.',
  },
  REORDER_FAILED: {
    status: 500,
    message: '시리즈 순서 저장에 실패했습니다.',
  },
  FULL: {
    status: 409,
    message: '시리즈에 글을 더 넣을 수 없습니다. (최대 1000개)',
  },
  LIMIT_REACHED: {
    status: 409,
    message: '시리즈는 최대 1000개까지 만들 수 있습니다.',
  },
} as const;
