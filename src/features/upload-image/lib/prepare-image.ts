import { IMAGE_ERROR, IMAGE_UPLOAD } from '~/shared/constants';
import { resizeImage } from '~/shared/lib';

const isAllowedType = (type: string) => type in IMAGE_UPLOAD.TYPES;

// 서버로 보내기 전에 서버와 같은 규칙으로 미리 확인한다. 실패하면 사용자에게 보여줄 메시지로 에러를 던진다.
// 크기는 줄인 뒤에 확인해서, 5MB를 넘는 큰 사진도 줄여서 5MB 아래가 되면 올릴 수 있게 한다.
export const prepareImage = async (file: File) => {
  // 서버와 같은 순서로 빈 파일을 먼저 본다 (형식 오류가 아니라 파일 없음)
  if (file.size === 0) {
    throw new Error(IMAGE_ERROR.FILE_REQUIRED.message);
  }

  if (!isAllowedType(file.type)) {
    throw new Error(IMAGE_ERROR.INVALID_TYPE.message);
  }

  let prepared: File;

  try {
    prepared = await resizeImage(file);
  } catch {
    // 확장자만 이미지이고 내용을 읽을 수 없는 파일
    throw new Error(IMAGE_ERROR.INVALID_TYPE.message);
  }

  if (prepared.size > IMAGE_UPLOAD.MAX_SIZE) {
    throw new Error(IMAGE_ERROR.TOO_LARGE.message);
  }

  return prepared;
};
