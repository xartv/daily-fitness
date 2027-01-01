import type { ButtonHTMLAttributes } from "react";
import cn from "classnames";

import styles from "./Button.module.css";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "outline" | "add" | "slot" | "text";
}

export const Button = ({
  variant = "primary",
  children,
  type = "button",
  className,
  ...rest
}: Props) => {
  return (
    <button
      {...rest}
      type={type}
      className={cn(styles.root, styles[variant], className)}
    >
      {children}
    </button>
  );
};
