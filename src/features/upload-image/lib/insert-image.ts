export const createPlaceholder = () =>
  `![업로드 중… ${crypto.randomUUID().slice(0, 8)}]()`;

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
  placeholder: string,
  url: string | null,
  alt = '',
) =>
  value.replace(placeholder, () =>
    url ? `![${alt.replace(/[[\]\r\n]/g, '')}](${url})` : '',
  );

export const replacePlaceholderKeepingCaret = (
  value: string,
  placeholder: string,
  caret: number,
  url: string | null,
  alt = '',
) => {
  const index = value.indexOf(placeholder);

  if (index === -1) {
    return { value, caret };
  }

  const next = replacePlaceholder(value, placeholder, url, alt);
  const end = index + placeholder.length;
  const delta = next.length - value.length;

  return {
    value: next,
    caret: caret > index ? Math.max(caret, end) + delta : caret,
  };
};
