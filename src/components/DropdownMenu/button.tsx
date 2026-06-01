import React from "react";
import styles from "./button.module.css";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "outline";
};

export function Button({
  variant = "default",
  className = "",
  ...props
}: Props) {
  return (
    <button
      {...props}
      className={`${styles.btn} ${variant === "outline" ? styles.outline : styles.default} ${className}`}
    />
  );
}
