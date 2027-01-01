import { Icon, type IconProps } from "@/components/Icon";
import type { ButtonHTMLAttributes } from "react";
import cn from "classnames";
import styles from "./IconButton.module.css";

interface Props extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  component: IconProps["component"];
  "aria-label": string;
}

export const IconButton = ({
  component,
  type = "button",
  className,
  ...props
}: Props) => {
  return (
    <button {...props} type={type} className={cn(styles.root, className)}>
      <Icon component={component} />
    </button>
  );
};
