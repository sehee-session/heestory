import { Button } from '@sehee-design/react';
import React from 'react';
import { IMAGE_UPLOAD } from '~/shared/constants';
import { Icon } from '~/shared/ui';
import * as styles from './image-button.css';

const ACCEPT = Object.keys(IMAGE_UPLOAD.TYPES).join(',');

type ImageButtonProps = {
  onSelect: (file: File) => void;
};

export const ImageButton = ({ onSelect }: ImageButtonProps) => {
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    event.target.value = '';

    if (file) {
      onSelect(file);
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        className={styles.input}
        type="file"
        accept={ACCEPT}
        aria-label="본문 이미지 선택"
        tabIndex={-1}
        onChange={handleFileChange}
      />
      <Button
        variant="icon"
        type="button"
        aria-label="이미지 삽입"
        title="이미지 삽입"
        onClick={() => inputRef.current?.click()}
      >
        <Icon icon="image" />
      </Button>
    </>
  );
};
