import { Select as BaseSelect } from '@base-ui/react/select';
import { Icon } from './icon';
import * as styles from './select.css';

const Label = ({
  className,
  ...props
}: React.ComponentProps<typeof BaseSelect.Label>) => (
  <BaseSelect.Label className={className ?? styles.label} {...props} />
);

type TriggerProps = React.ComponentProps<typeof BaseSelect.Trigger> & {
  placeholder?: string;
};

const Trigger = ({
  className,
  children,
  placeholder,
  ...props
}: TriggerProps) => (
  <BaseSelect.Trigger className={className ?? styles.trigger} {...props}>
    {children ?? (
      <>
        <BaseSelect.Value className={styles.value} placeholder={placeholder} />
        <BaseSelect.Icon className={styles.icon}>
          <Icon icon="expand" size={16} aria-hidden />
        </BaseSelect.Icon>
      </>
    )}
  </BaseSelect.Trigger>
);

const Popup = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof BaseSelect.Popup>) => (
  <BaseSelect.Portal>
    <BaseSelect.Positioner
      className={styles.positioner}
      side="bottom"
      align="start"
      sideOffset={4}
      alignItemWithTrigger={false}
    >
      <BaseSelect.Popup className={className ?? styles.popup} {...props}>
        <BaseSelect.List className={styles.list}>{children}</BaseSelect.List>
      </BaseSelect.Popup>
    </BaseSelect.Positioner>
  </BaseSelect.Portal>
);

const Item = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof BaseSelect.Item>) => (
  <BaseSelect.Item className={className ?? styles.item} {...props}>
    <BaseSelect.ItemIndicator className={styles.itemIndicator}>
      <Icon icon="check" size={14} aria-hidden />
    </BaseSelect.ItemIndicator>
    <BaseSelect.ItemText className={styles.itemText}>
      {children}
    </BaseSelect.ItemText>
  </BaseSelect.Item>
);

export const Select = {
  Root: BaseSelect.Root,
  Label,
  Trigger,
  Popup,
  Item,
};
