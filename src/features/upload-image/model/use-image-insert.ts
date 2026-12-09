import React from 'react';
import { useUploadImage } from '../api/use-upload-image';
import {
  insertAtSelection,
  replacePlaceholder,
  UPLOADING_PLACEHOLDER,
} from '../lib/insert-image';

type UseImageInsertParams = {
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  onChange: (value: string) => void;
};

export const useImageInsert = ({
  textareaRef,
  onChange,
}: UseImageInsertParams) => {
  const mutation = useUploadImage();

  const insertImage = async (file: File) => {
    const textarea = textareaRef.current;

    if (!textarea || mutation.isPending) {
      return;
    }

    const inserted = insertAtSelection(
      textarea.value,
      textarea.selectionStart,
      textarea.selectionEnd,
      UPLOADING_PLACEHOLDER,
    );

    onChange(inserted.value);

    requestAnimationFrame(() => {
      textarea.focus({ preventScroll: true });
      textarea.setSelectionRange(inserted.cursor, inserted.cursor);
    });

    try {
      const { url } = await mutation.mutateAsync(file);

      onChange(replacePlaceholder(textarea.value, url));
    } catch {
      onChange(replacePlaceholder(textarea.value, null));
    }
  };

  return { insertImage, isPending: mutation.isPending };
};
