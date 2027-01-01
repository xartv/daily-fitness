import type { ComponentType, SVGProps } from "react";
import cn from "classnames";

import styles from "./Icon.module.css";

export interface IconProps extends SVGProps<SVGSVGElement> {
  component: ComponentType<SVGProps<SVGSVGElement>>;
}

export const Icon = ({
  component: Component,
  "aria-label": ariaLabel,
  className,
  ...rest
}: IconProps) => {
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
