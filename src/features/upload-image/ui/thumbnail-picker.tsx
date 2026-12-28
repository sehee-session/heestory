import {
  Button,
  Spinner,
  HStack,
  VStack,
  VisuallyHidden,
} from '@sehee-design/react';
import React from 'react';
import { IMAGE_UPLOAD } from '~/shared/constants';
import { Icon } from '~/shared/ui';
import { useUploadImage } from '../api/use-upload-image';
import * as styles from './thumbnail-picker.css';

const ACCEPT = Object.keys(IMAGE_UPLOAD.TYPES).join(',');

type ThumbnailPickerProps = {
  value: string | null;
  onChange: (url: string | null) => void;
  label?: string;
};

export const ThumbnailPicker = ({
  value,
  onChange,
  label = '썸네일',
}: ThumbnailPickerProps) => {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const mutation = useUploadImage();

  const openFileDialog = () => inputRef.current?.click();

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    event.target.value = '';

    if (!file) {
      return;
    }

    try {
      const { url } = await mutation.mutateAsync(file);
      onChange(url);
    } catch {}
  };

  return (
    <VStack gap="sm">
      <VisuallyHidden>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          aria-label={`${label} 이미지 선택`}
          tabIndex={-1}
          onChange={handleFileChange}
        />
      </VisuallyHidden>
      {mutation.isPending ? (
        <HStack gap="sm" justify="center" className={styles.uploading}>
          <Spinner size="md" className={styles.spinner} />
          <span>업로드 중...</span>
        </HStack>
      ) : value ? (
        <>
          <img className={styles.image} src={value} alt={`${label} 미리보기`} />
          <HStack gap="sm" align="stretch">
            <Button type="button" variant="ghost" onClick={openFileDialog}>
              바꾸기
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => onChange(null)}
            >
              지우기
            </Button>
          </HStack>
        </>
      ) : (
        <Button
          type="button"
          variant="ghost"
          className={styles.empty}
          onClick={openFileDialog}
        >
          <Icon icon="image" size={24} />
          {label} 추가
        </Button>
      )}
    </VStack>
  );
};
