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
  const isComposing =
    event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229;

  if (!close || event.metaKey || event.ctrlKey || isComposing) return;
  if (selectionStart === selectionEnd) return;

  event.preventDefault();

  const wrapped = open + value.slice(selectionStart, selectionEnd) + close;

  if (document.execCommand?.('insertText', false, wrapped)) {
    textarea.setSelectionRange(selectionStart + 1, selectionEnd + 1);
    return;
  }

  onChange(
    value.slice(0, selectionStart) + wrapped + value.slice(selectionEnd),
  );

  requestAnimationFrame(() => {
    textarea.focus({ preventScroll: true });
    textarea.setSelectionRange(selectionStart + 1, selectionEnd + 1);
  });
};
