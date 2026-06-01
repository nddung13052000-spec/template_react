import cn from "classnames";
import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import styles from "./Checkbox.module.css";

type CheckboxProps = ComponentProps<"input"> & {
  indeterminate?: boolean;
  hideBox?: boolean;
  children?: ReactNode;
};

export function Checkbox({
  indeterminate = false,
  className,
  children,
  hideBox = false,
  ...props
}: CheckboxProps) {
  const checkboxRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!checkboxRef.current) return;
    checkboxRef.current.indeterminate = indeterminate;
  }, [indeterminate]);

  if (children) {
    return (
      <label className={cn(styles.checkboxLabel, className)}>
        <div className={styles.checkboxWrapper} data-hide={String(hideBox)}>
          <input
            ref={checkboxRef}
            className={styles.checkbox}
            {...props}
            type="checkbox"
          />
        </div>
        <div className={styles.flex}>{children}</div>
      </label>
    );
  }

  return (
    <input
      ref={checkboxRef}
      className={cn(styles.checkbox, className)}
      {...props}
      type="checkbox"
    />
  );
}
