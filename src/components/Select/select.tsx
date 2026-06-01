import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import cn from "classnames";
import styles from "./select.module.css";

type SelectCtx = {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  value: string;
  setValue: (nextValue: string) => void;
  disabled: boolean;
  rootRef: React.RefObject<HTMLDivElement | null>;
  labels: Record<string, string>;
  registerOption: (optionValue: string, label: string) => void;
  unregisterOption: (optionValue: string) => void;
};

const SelectContext = createContext<SelectCtx | null>(null);

function useSelectCtx() {
  const ctx = useContext(SelectContext);
  if (!ctx) throw new Error("Select components must be used inside <Select>");
  return ctx;
}

type SelectProps = {
  children: React.ReactNode;
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  className?: string;
};

export function Select({
  children,
  name,
  value: controlledValue,
  defaultValue = "",
  onValueChange,
  disabled = false,
  className,
}: SelectProps) {
  const [open, setOpen] = useState(false);
  const [labels, setLabels] = useState<Record<string, string>>({});
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const rootRef = useRef<HTMLDivElement>(null);

  const isControlled = controlledValue !== undefined;
  const value = isControlled ? controlledValue : uncontrolledValue;

  const setValue = useCallback(
    (nextValue: string) => {
      if (!isControlled) setUncontrolledValue(nextValue);
      onValueChange?.(nextValue);
      setOpen(false);
    },
    [isControlled, onValueChange],
  );

  const registerOption = useCallback((optionValue: string, label: string) => {
    setLabels((prev) => {
      if (prev[optionValue] === label) return prev;
      return { ...prev, [optionValue]: label };
    });
  }, []);

  const unregisterOption = useCallback((optionValue: string) => {
    setLabels((prev) => {
      if (!(optionValue in prev)) return prev;
      const next = { ...prev };
      delete next[optionValue];
      return next;
    });
  }, []);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (!rootRef.current?.contains(target)) setOpen(false);
    };

    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const ctx = useMemo(
    () => ({
      open,
      setOpen,
      value,
      setValue,
      disabled,
      rootRef,
      labels,
      registerOption,
      unregisterOption,
    }),
    [open, value, setValue, disabled, labels, registerOption, unregisterOption],
  );

  return (
    <SelectContext.Provider value={ctx}>
      <div className={cn(styles.root, className)} ref={rootRef}>
        {name ? <input type="hidden" name={name} value={value} /> : null}
        {children}
      </div>
    </SelectContext.Provider>
  );
}

export function SelectTrigger({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { open, setOpen, disabled } = useSelectCtx();

  return (
    <button
      type="button"
      className={cn(
        styles.trigger,
        disabled && styles.triggerDisabled,
        className,
      )}
      aria-haspopup="listbox"
      aria-expanded={open}
      disabled={disabled}
      onClick={() => setOpen((prev) => !prev)}
    >
      {children}
      <span className={`${styles.icon} ${open ? styles.iconOpen : ""}`}>▾</span>
    </button>
  );
}

export function SelectValue({
  placeholder,
  className,
}: {
  placeholder?: string;
  className?: string;
}) {
  const { value, labels } = useSelectCtx();
  const label = value ? labels[value] : "";

  if (!label) {
    return (
      <span className={cn(styles.value, styles.placeholder, className)}>
        {placeholder ?? "Select an option"}
      </span>
    );
  }

  return <span className={cn(styles.value, className)}>{label}</span>;
}

export function SelectContent({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { open, setOpen, rootRef } = useSelectCtx();
  const contentRef = useRef<HTMLDivElement>(null);
  const [openToTop, setOpenToTop] = useState(false);
  const [isPositioned, setIsPositioned] = useState(false);

  const updatePosition = useCallback(() => {
    const trigger = rootRef.current;
    const content = contentRef.current;
    if (!trigger || !content) return;

    const gap = 6;
    const triggerRect = trigger.getBoundingClientRect();
    const contentHeight = content.offsetHeight;
    const spaceBelow = window.innerHeight - triggerRect.bottom;
    const spaceAbove = triggerRect.top;

    const shouldOpenToTop =
      spaceBelow < contentHeight + gap && spaceAbove > spaceBelow;

    setOpenToTop((prev) => (prev === shouldOpenToTop ? prev : shouldOpenToTop));
    setIsPositioned(true);
  }, [rootRef]);

  useLayoutEffect(() => {
    if (!open) {
      setIsPositioned(false);
      return;
    }
    updatePosition();
  }, [open, updatePosition, children]);

  useEffect(() => {
    if (!open) return;

    let rafId = 0;
    const onViewportChange = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updatePosition);
    };

    window.addEventListener("resize", onViewportChange);
    window.addEventListener("scroll", onViewportChange, true);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onViewportChange);
      window.removeEventListener("scroll", onViewportChange, true);
    };
  }, [open, updatePosition]);

  useLayoutEffect(() => {
    if (!open || !isPositioned) return;

    const content = contentRef.current;
    if (!content) return;

    const selectedOption = content.querySelector<HTMLElement>(
      '[role="option"][aria-selected="true"]',
    );

    if (!selectedOption) return;

    const containerTop = content.scrollTop;
    const containerBottom = containerTop + content.clientHeight;
    const optionTop = selectedOption.offsetTop;
    const optionBottom = optionTop + selectedOption.offsetHeight;

    if (optionTop < containerTop) {
      content.scrollTop = optionTop;
      return;
    }

    if (optionBottom > containerBottom) {
      content.scrollTop = optionBottom - content.clientHeight;
    }
  }, [open, isPositioned, children]);

  return (
    <div
      ref={contentRef}
      role="listbox"
      aria-hidden={!open}
      className={cn(
        styles.content,
        openToTop && styles.contentTop,
        !open && styles.contentClosed,
        open && !isPositioned && styles.contentPositioning,
        className,
      )}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      {children}
    </div>
  );
}

type SelectItemProps = {
  value: string;
  children: React.ReactNode;
  disabled?: boolean;
  className?: string;
};

export function SelectItem({
  value,
  children,
  disabled = false,
  className,
}: SelectItemProps) {
  const {
    value: selectedValue,
    setValue,
    registerOption,
    unregisterOption,
  } = useSelectCtx();

  const textValue =
    typeof children === "string" || typeof children === "number"
      ? String(children)
      : "";

  useEffect(() => {
    registerOption(value, textValue);
    return () => unregisterOption(value);
  }, [value, textValue, registerOption, unregisterOption]);

  const isSelected = selectedValue === value;

  return (
    <button
      type="button"
      role="option"
      aria-selected={isSelected}
      disabled={disabled}
      className={cn(
        styles.item,
        isSelected && styles.itemSelected,
        disabled && styles.itemDisabled,
        className,
      )}
      onClick={() => {
        if (!disabled) setValue(value);
      }}
    >
      {children}
    </button>
  );
}
