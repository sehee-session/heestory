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

export const replacePlaceholderKeepingCaret = (
  value: string,
  caret: number,
  url: string | null,
  alt = '',
) => {
  const index = value.indexOf(UPLOADING_PLACEHOLDER);

  if (index === -1) {
    return { value, caret };
  }

  const next = replacePlaceholder(value, url, alt);
  const end = index + UPLOADING_PLACEHOLDER.length;
  const delta = next.length - value.length;

  return {
    value: next,
    caret: caret > index ? Math.max(caret, end) + delta : caret,
  };
};
