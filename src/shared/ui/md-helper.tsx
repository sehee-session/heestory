import { Button, HStack, Select } from '@sehee-design/react';
import { HEADING_SELECT, MARKDOWN_STRATEGIES } from '../constants/md-helper';
import { replaceTextareaValue } from '../lib/replace-textarea-value';
import { Icon } from './icon';
import * as styles from './md-helper.css';

const HEADING_ITEMS = HEADING_SELECT.map(({ value, label }) => ({
  value,
  label,
}));

export const MarkdownHelper = ({
  textareaRef,
  onChangeTextarea,
}: {
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  onChangeTextarea: (value: string) => void;
}) => {
  const onApplyStrategy = (key: keyof typeof MARKDOWN_STRATEGIES) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const scrollTop = textarea.scrollTop;
    const scrollLeft = textarea.scrollLeft;

    const result = MARKDOWN_STRATEGIES[key].execute({
      value: textarea.value,
      selectionStart: textarea.selectionStart,
      selectionEnd: textarea.selectionEnd,
    });

    if (!replaceTextareaValue(textarea, result.text)) {
      onChangeTextarea(result.text);
    }

    requestAnimationFrame(() => {
      textarea.focus({ preventScroll: true });

      textarea.setSelectionRange(result.selectionStart, result.selectionEnd);

      textarea.scrollTop = scrollTop;
      textarea.scrollLeft = scrollLeft;
    });
  };

  return (
    <HStack
      gap="md"
      wrap
      className={styles.container}
      role="toolbar"
      aria-label="서식"
    >
      <HStack gap="xs" className={styles.group}>
        <Select.Root
          items={HEADING_ITEMS}
          value={null}
          onValueChange={(value) => {
            const action = HEADING_SELECT.find((item) => item.value === value);
            if (action) onApplyStrategy(action.value);
          }}
        >
          <Select.Trigger
            className={styles.headingSelect}
            aria-label="Heading"
            placeholder="Heading"
          />
          <Select.Popup>
            {HEADING_ITEMS.map((item) => (
              <Select.Item key={item.value} value={item.value}>
                {item.label}
              </Select.Item>
            ))}
          </Select.Popup>
        </Select.Root>
      </HStack>

      <HStack gap="xs" className={styles.group}>
        <Button
          variant="icon"
          type="button"
          aria-label={MARKDOWN_STRATEGIES.bold.label}
          title={MARKDOWN_STRATEGIES.bold.label}
          onClick={() => onApplyStrategy(MARKDOWN_STRATEGIES.bold.value)}
        >
          <Icon icon="bold" />
        </Button>
        <Button
          variant="icon"
          type="button"
          aria-label={MARKDOWN_STRATEGIES.italic.label}
          title={MARKDOWN_STRATEGIES.italic.label}
          onClick={() => onApplyStrategy(MARKDOWN_STRATEGIES.italic.value)}
        >
          <Icon icon="italic" />
        </Button>
        <Button
          variant="icon"
          type="button"
          aria-label={MARKDOWN_STRATEGIES.strikethrough.label}
          title={MARKDOWN_STRATEGIES.strikethrough.label}
          onClick={() =>
            onApplyStrategy(MARKDOWN_STRATEGIES.strikethrough.value)
          }
        >
          <Icon icon="lineThrough" />
        </Button>
      </HStack>

      <HStack gap="xs" className={styles.group}>
        <Button
          variant="icon"
          type="button"
          aria-label={MARKDOWN_STRATEGIES.codeBlock.label}
          title={MARKDOWN_STRATEGIES.codeBlock.label}
          onClick={() => onApplyStrategy(MARKDOWN_STRATEGIES.codeBlock.value)}
        >
          <Icon icon="code" />
        </Button>
        <Button
          variant="icon"
          type="button"
          aria-label={MARKDOWN_STRATEGIES.unorderedList.label}
          title={MARKDOWN_STRATEGIES.unorderedList.label}
          onClick={() =>
            onApplyStrategy(MARKDOWN_STRATEGIES.unorderedList.value)
          }
        >
          <Icon icon="ul" />
        </Button>
        <Button
          variant="icon"
          type="button"
          aria-label={MARKDOWN_STRATEGIES.orderedList.label}
          title={MARKDOWN_STRATEGIES.orderedList.label}
          onClick={() => onApplyStrategy(MARKDOWN_STRATEGIES.orderedList.value)}
        >
          <Icon icon="ol" />
        </Button>
        <Button
          variant="icon"
          type="button"
          aria-label={MARKDOWN_STRATEGIES.link.label}
          title={MARKDOWN_STRATEGIES.link.label}
          onClick={() => onApplyStrategy(MARKDOWN_STRATEGIES.link.value)}
        >
          <Icon icon="link" />
        </Button>
        <Button
          variant="icon"
          type="button"
          aria-label={MARKDOWN_STRATEGIES.table.label}
          title={MARKDOWN_STRATEGIES.table.label}
          onClick={() => onApplyStrategy(MARKDOWN_STRATEGIES.table.value)}
        >
          <Icon icon="table" />
        </Button>
        <Button
          variant="icon"
          type="button"
          aria-label={MARKDOWN_STRATEGIES.footnote.label}
          title={MARKDOWN_STRATEGIES.footnote.label}
          onClick={() => onApplyStrategy(MARKDOWN_STRATEGIES.footnote.value)}
        >
          <span className={styles.footnoteIcon}>¹</span>
        </Button>
      </HStack>
    </HStack>
  );
};
