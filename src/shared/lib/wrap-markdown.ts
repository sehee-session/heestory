const WRAP_PAIRS: Record<string, string> = {
  '(': ')',
  '[': ']',
  '{': '}',
  '`': '`',
  "'": "'",
  '"': '"',
  '*': '*',
  _: '_',
  '~': '~',
};

export const handleMarkdownWrap = (
  event: React.KeyboardEvent<HTMLTextAreaElement>,
  onChange: (value: string) => void,
) => {
  const open = event.key;
  const close = WRAP_PAIRS[open];
  const textarea = event.currentTarget;
  const { value, selectionStart, selectionEnd } = textarea;

  if (!close || event.metaKey || event.ctrlKey) return;
  if (selectionStart === selectionEnd) return;

  event.preventDefault();

  const selected = value.slice(selectionStart, selectionEnd);

  onChange(
    value.slice(0, selectionStart) +
      open +
      selected +
      close +
      value.slice(selectionEnd),
  );

  requestAnimationFrame(() => {
    textarea.focus({ preventScroll: true });
    textarea.setSelectionRange(selectionStart + 1, selectionEnd + 1);
  });
};
