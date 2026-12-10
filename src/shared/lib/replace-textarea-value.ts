export const replaceTextareaValue = (
  textarea: HTMLTextAreaElement,
  nextValue: string,
) => {
  const { value } = textarea;

  if (value === nextValue) return true;

  let start = 0;

  while (start < value.length && value[start] === nextValue[start]) {
    start += 1;
  }

  let end = value.length;
  let nextEnd = nextValue.length;

  while (
    end > start &&
    nextEnd > start &&
    value[end - 1] === nextValue[nextEnd - 1]
  ) {
    end -= 1;
    nextEnd -= 1;
  }

  const text = nextValue.slice(start, nextEnd);

  textarea.focus({ preventScroll: true });
  textarea.setSelectionRange(start, end);

  return text
    ? Boolean(document.execCommand?.('insertText', false, text))
    : Boolean(document.execCommand?.('delete'));
};
