import React from 'react';
import { flushSync } from 'react-dom';
import { useUploadImage } from '../api/use-upload-image';
import {
  createPlaceholder,
  insertAtSelection,
  replacePlaceholderKeepingCaret,
} from '../lib/insert-image';
import { pickImageFiles } from '../lib/pick-image-files';

type UseImageInsertParams = {
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  onChange: (value: string) => void;
};

export const useImageInsert = ({
  textareaRef,
  onChange,
}: UseImageInsertParams) => {
  const mutation = useUploadImage();

  const uploadInto = async (
    textarea: HTMLTextAreaElement,
    file: File,
    placeholder: string,
  ) => {
    const settle = (url: string | null) => {
      const next = replacePlaceholderKeepingCaret(
        textarea.value,
        placeholder,
        textarea.selectionStart,
        url,
        file.name,
      );

      flushSync(() => onChange(next.value));
      textarea.setSelectionRange(next.caret, next.caret);
    };

    try {
      const { url } = await mutation.mutateAsync(file);

      settle(url);
    } catch {
      settle(null);
    }
  };

  const insertImages = (files: File[]) => {
    const textarea = textareaRef.current;

    if (!textarea || files.length === 0) {
      return;
    }

    const uploads = files.map((file) => ({
      file,
      placeholder: createPlaceholder(),
    }));
    const inserted = insertAtSelection(
      textarea.value,
      textarea.selectionStart,
      textarea.selectionEnd,
      uploads.map(({ placeholder }) => placeholder).join('\n'),
    );

    flushSync(() => onChange(inserted.value));
    textarea.focus({ preventScroll: true });
    textarea.setSelectionRange(inserted.cursor, inserted.cursor);

    uploads.forEach(({ file, placeholder }) =>
      uploadInto(textarea, file, placeholder),
    );
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const files = pickImageFiles(event.clipboardData.files);

    if (files.length === 0) {
      return;
    }

    event.preventDefault();
    insertImages(files);
  };

  const handleDragOver = (event: React.DragEvent<HTMLTextAreaElement>) => {
    if (event.dataTransfer.types.includes('Files')) {
      event.preventDefault();
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLTextAreaElement>) => {
    if (!event.dataTransfer.types.includes('Files')) {
      return;
    }

    event.preventDefault();
    insertImages(pickImageFiles(event.dataTransfer.files));
  };

  return {
    insertImages,
    textareaHandlers: {
      onPaste: handlePaste,
      onDragOver: handleDragOver,
      onDrop: handleDrop,
    },
  };
};
