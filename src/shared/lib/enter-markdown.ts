export const handleMarkdownEnter = (
  event: React.KeyboardEvent<HTMLTextAreaElement>,
  onChange: (value: string) => void,
) => {
  // React SyntheticEvent에는 isComposing이 없어서 nativeEvent에서 읽는다.
  // Safari는 조합을 끝내는 Enter에서 isComposing 대신 keyCode 229를 보낸다.
  const isComposing =
    event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229;

  if (event.key !== 'Enter' || event.shiftKey || isComposing) return;

  const textarea = event.currentTarget;
  const { value, selectionStart, selectionEnd } = textarea;

  const lineStart = value.lastIndexOf('\n', selectionStart - 1) + 1;
  const lineEnd = value.indexOf('\n', selectionStart);

  const line = value.slice(lineStart, lineEnd === -1 ? value.length : lineEnd);

  const match = line.match(/^(\s*)([-*+]|\d+\.)\s+(.*)$/);

  if (!match) return;

  const [, indent, marker, content] = match;

  // 빈 목록 항목이면 목록 종료
  if (!content.trim()) {
    event.preventDefault();

    const newValue = value.slice(0, lineStart) + value.slice(selectionStart);

    onChange(newValue);

    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(lineStart, lineStart);
    });

    return;
  }

  event.preventDefault();

  const nextMarker = /^\d+\.$/.test(marker)
    ? `${Number.parseInt(marker, 10) + 1}.`
    : marker;

  const insertion = `\n${indent}${nextMarker} `;

  const newValue =
    value.slice(0, selectionStart) + insertion + value.slice(selectionEnd);

  const cursorPosition = selectionStart + insertion.length;

  onChange(newValue);

  requestAnimationFrame(() => {
    textarea.focus({ preventScroll: true });
    textarea.setSelectionRange(cursorPosition, cursorPosition);
  });
};
