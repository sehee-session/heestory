import * as styles from './input.css';

export const Input = ({
  className,
  ...props
}: React.ComponentProps<'input'>) => (
  <input
    {...props}
    className={[styles.container, className].filter(Boolean).join(' ')}
  />
);
