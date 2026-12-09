import React from 'react';
import { useUploadImage } from '../api/use-upload-image';
import {
  createPlaceholder,
  insertAtSelection,
  replacePlaceholderKeepingCaret,
} from '../lib/insert-image';
import { pickImageFile } from '../lib/pick-image-file';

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

    const placeholder = createPlaceholder();
    const inserted = insertAtSelection(
      textarea.value,
      textarea.selectionStart,
      textarea.selectionEnd,
      placeholder,
    );

    let isCaretRestored = false;

    onChange(inserted.value);

    requestAnimationFrame(() => {
      textarea.focus({ preventScroll: true });

      if (textarea.value === inserted.value) {
        textarea.setSelectionRange(inserted.cursor, inserted.cursor);
      }

      isCaretRestored = true;
    });

    const settle = (url: string | null) => {
      const next = replacePlaceholderKeepingCaret(
        textarea.value,
        placeholder,
        isCaretRestored ? textarea.selectionStart : inserted.cursor,
        url,
        file.name,
      );

      onChange(next.value);

      requestAnimationFrame(() => {
        if (textarea.value === next.value) {
          textarea.setSelectionRange(next.caret, next.caret);
        }
      });
    };

    try {
      const { url } = await mutation.mutateAsync(file);

      settle(url);
    } catch {
      settle(null);
    }
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const file = pickImageFile(event.clipboardData.files);

    if (!file) {
      return;
    }

    event.preventDefault();
    insertImage(file);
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

    const file = pickImageFile(event.dataTransfer.files);

    if (file) {
      insertImage(file);
    }
  };

  return {
    insertImage,
    isPending: mutation.isPending,
    textareaHandlers: {
      onPaste: handlePaste,
      onDragOver: handleDragOver,
      onDrop: handleDrop,
    },
  };
};
