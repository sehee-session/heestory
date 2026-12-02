import { useMutation } from '@tanstack/react-query';
import { fetcher } from '~/shared/api';
import { API_PATHS, IMAGE_UPLOAD } from '~/shared/constants';
import { prepareImage } from '../lib/prepare-image';

// 업로드 중인지 페이지에서 useIsMutating으로 확인할 때 쓴다 (업로드 중에는 저장을 막는다)
export const UPLOAD_IMAGE_MUTATION_KEY = ['upload-image'] as const;

export type UploadImageResult = { url: string };

// 확인 → 리사이징 → FormData → POST /api/images. 썸네일과 본문 이미지가 같이 쓴다.
// 실패 시 에러 토스트는 ReactQueryProvider의 mutation onError가 띄운다.
export const useUploadImage = () =>
  useMutation<UploadImageResult, Error, File>({
    mutationKey: UPLOAD_IMAGE_MUTATION_KEY,
    mutationFn: async (file) => {
      const prepared = await prepareImage(file);
      const body = new FormData();

      body.set(IMAGE_UPLOAD.FIELD, prepared);

      return fetcher.post<UploadImageResult>(API_PATHS.IMAGE.BASE, body);
    },
  });
