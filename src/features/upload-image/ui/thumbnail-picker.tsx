import React from 'react';
import { IMAGE_UPLOAD } from '~/shared/constants';
import { Button, Icon, Spinner } from '~/shared/ui';
import { useUploadImage } from '../api/use-upload-image';
import * as styles from './thumbnail-picker.css';

const ACCEPT = Object.keys(IMAGE_UPLOAD.TYPES).join(',');

type ThumbnailPickerProps = {
  value: string | null;
  onChange: (url: string | null) => void;
};

// 썸네일을 고르면 바로 업로드하고, 받은 주소를 onChange로 넘긴다.
// 업로드에 실패하면 onChange를 부르지 않아서 기존 썸네일이 그대로 남는다.
export const ThumbnailPicker = ({ value, onChange }: ThumbnailPickerProps) => {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const mutation = useUploadImage();

  const openFileDialog = () => inputRef.current?.click();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    // 같은 파일을 다시 골라도 change가 일어나도록 비운다
    event.target.value = '';

    if (!file) {
      return;
    }

    mutation.mutate(file, { onSuccess: ({ url }) => onChange(url) });
  };

  return (
    <div className={styles.picker}>
      <input
        ref={inputRef}
        className={styles.input}
        type="file"
        accept={ACCEPT}
        aria-label="썸네일 이미지 선택"
        tabIndex={-1}
        onChange={handleFileChange}
      />
      {mutation.isPending ? (
        <div className={styles.uploading}>
          <Spinner size="md" />
          <span>업로드 중...</span>
        </div>
      ) : value ? (
        <>
          <img className={styles.image} src={value} alt="썸네일 미리보기" />
          <div className={styles.actions}>
            <Button type="button" variant="secondary" onClick={openFileDialog}>
              바꾸기
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => onChange(null)}
            >
              지우기
            </Button>
          </div>
        </>
      ) : (
        <button type="button" className={styles.empty} onClick={openFileDialog}>
          <Icon icon="image" />
          썸네일 추가
        </button>
      )}
    </div>
  );
};
