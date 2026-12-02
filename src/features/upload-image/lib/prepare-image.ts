import { IMAGE_ERROR, IMAGE_UPLOAD } from '~/shared/constants';
import { resizeImage } from '~/shared/lib';

const isAllowedType = (type: string) => type in IMAGE_UPLOAD.TYPES;

export const prepareImage = async (file: File) => {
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
    throw new Error(IMAGE_ERROR.INVALID_TYPE.message);
  }

  if (prepared.size > IMAGE_UPLOAD.MAX_SIZE) {
    throw new Error(IMAGE_ERROR.TOO_LARGE.message);
  }

  return prepared;
};
