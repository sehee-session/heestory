import { useMutation } from '@tanstack/react-query';
import { fetcher } from '~/shared/api';
import { API_PATHS, IMAGE_UPLOAD } from '~/shared/constants';
import { prepareImage } from '../lib/prepare-image';

export const UPLOAD_IMAGE_MUTATION_KEY = ['upload-image'] as const;

export type UploadImageResult = { url: string };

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
