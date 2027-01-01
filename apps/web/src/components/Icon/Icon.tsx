import type { ComponentType, SVGProps } from "react";
import cn from "classnames";

import styles from "./Icon.module.css";

interface Props extends SVGProps<SVGSVGElement> {
  component: ComponentType<SVGProps<SVGSVGElement>>;
}

export const Icon = ({
  component: Component,
  "aria-label": ariaLabel,
  className,
  ...rest
}: Props) => {
  return (
    <Component
      {...rest}
      aria-label={ariaLabel}
      aria-hidden={!ariaLabel}
      className={cn(styles.root, className)}
      role={ariaLabel ? "img" : undefined}
    />
  );
};
