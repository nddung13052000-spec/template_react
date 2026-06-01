import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import styles from "./dropdown-menu.module.css";

type Align = "start" | "end";

type RootCtx = {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  align: Align;
  setAlign: React.Dispatch<React.SetStateAction<Align>>;
  rootRef: React.RefObject<HTMLDivElement | null>;
};

const DropdownMenuContext = createContext<RootCtx | null>(null);

function useDropdownMenuCtx() {
  const ctx = useContext(DropdownMenuContext);
  if (!ctx)
    throw new Error(
      "DropdownMenu components must be used inside <DropdownMenu>",
    );
  return ctx;
}

export function DropdownMenu({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [align, setAlign] = useState<Align>("start");
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (!rootRef.current?.contains(target)) setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const value = useMemo(
    () => ({ open, setOpen, align, setAlign, rootRef }),
    [open, align],
  );

  return (
    <DropdownMenuContext.Provider value={value}>
      <div className={styles.root} ref={rootRef}>
        {children}
      </div>
    </DropdownMenuContext.Provider>
  );
}

export function DropdownMenuTrigger({
  asChild,
  children,
}: {
  asChild?: boolean;
  children: React.ReactElement;
}) {
  const { open, setOpen } = useDropdownMenuCtx();

  const triggerProps: React.HTMLAttributes<HTMLElement> = {
    onClick: () => setOpen((v) => !v),
    "aria-haspopup": "menu",
    "aria-expanded": open,
  };

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, {
      ...triggerProps,
      ...children.props,
      onClick: (e: React.MouseEvent) => {
        children.props.onClick?.(e);
        (triggerProps.onClick as any)?.(e);
      },
    });
  }

  return (
    <button className={styles.trigger} type="button" {...triggerProps}>
      {children}
    </button>
  );
}

export function DropdownMenuContent({
  className,
  align = "start",
  children,
}: {
  className?: string;
  align?: Align;
  children: React.ReactNode;
}) {
  const { open, setOpen, setAlign } = useDropdownMenuCtx();
  useEffect(() => setAlign(align), [align, setAlign]);

  if (!open) return null;

  return (
    <div
      role="menu"
      className={`${styles.content} ${align === "end" ? styles.alignEnd : styles.alignStart} ${className ?? ""}`}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      {children}
    </div>
  );
}

export function DropdownMenuLabel({ children }: { children: React.ReactNode }) {
  return <div className={styles.label}>{children}</div>;
}

export function DropdownMenuGroup({ children }: { children: React.ReactNode }) {
  return <div className={styles.group}>{children}</div>;
}

export function DropdownMenuSeparator() {
  return <div className={styles.separator} />;
}

export function DropdownMenuItem({
  children,
  disabled,
  onSelect,
}: {
  children: React.ReactNode;
  disabled?: boolean;
  onSelect?: () => void;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      className={`${styles.item} ${disabled ? styles.disabled : ""}`}
      disabled={disabled}
      onClick={() => {
        if (!disabled) onSelect?.();
      }}
    >
      {children}
    </button>
  );
}

export function DropdownMenuShortcut({
  children,
}: {
  children: React.ReactNode;
}) {
  return <span className={styles.shortcut}>{children}</span>;
}

/** Sub menu **/
type SubCtx = {
  subOpen: boolean;
  setSubOpen: React.Dispatch<React.SetStateAction<boolean>>;
};
const SubContext = createContext<SubCtx | null>(null);

function useSubCtx() {
  const ctx = useContext(SubContext);
  if (!ctx)
    throw new Error("Sub components must be used inside <DropdownMenuSub>");
  return ctx;
}

export function DropdownMenuSub({ children }: { children: React.ReactNode }) {
  const [subOpen, setSubOpen] = useState(false);
  const value = useMemo(() => ({ subOpen, setSubOpen }), [subOpen]);
  return <SubContext.Provider value={value}>{children}</SubContext.Provider>;
}

export function DropdownMenuSubTrigger({
  children,
}: {
  children: React.ReactNode;
}) {
  const { subOpen, setSubOpen } = useSubCtx();
  return (
    <button
      type="button"
      className={styles.item}
      onMouseEnter={() => setSubOpen(true)}
      onMouseLeave={() => setSubOpen(false)}
      onClick={() => setSubOpen((v) => !v)}
    >
      <span>{children}</span>
      <span className={styles.shortcut}>›</span>
    </button>
  );
}

export function DropdownMenuPortal({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

export function DropdownMenuSubContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const { subOpen, setSubOpen } = useSubCtx();
  if (!subOpen) return null;

  return (
    <div
      className={styles.subContent}
      onMouseEnter={() => setSubOpen(true)}
      onMouseLeave={() => setSubOpen(false)}
    >
      {children}
    </div>
  );
}
