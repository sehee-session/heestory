export const UPLOADING_PLACEHOLDER = '![업로드 중…]()';

export const insertAtSelection = (
  value: string,
  selectionStart: number,
  selectionEnd: number,
  text: string,
) => ({
  value: value.slice(0, selectionStart) + text + value.slice(selectionEnd),
  cursor: selectionStart + text.length,
});

export const replacePlaceholder = (
  value: string,
  url: string | null,
  alt = '',
) =>
  value.replace(UPLOADING_PLACEHOLDER, () =>
    url ? `![${alt.replace(/[[\]\r\n]/g, '')}](${url})` : '',
  );
