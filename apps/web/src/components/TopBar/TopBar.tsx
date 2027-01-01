import styles from "./TopBar.module.css";
import { Icon } from "@/components/Icon";

import { Button } from "@/components/Button";
import { IconButton } from "@/components/IconButton";
import ChevronLeft from "@/assets/icons/chevron-left.svg?react";
import Close from "@/assets/icons/close.svg?react";

interface Props {
  variant: "back" | "close" | "back-icon";
  title: string;
  titleTag?: "h1" | "h2" | "h3";
  onClick: () => void;
}

const VariantToIconMap = {
  back: ChevronLeft,
  close: Close,
  "back-icon": ChevronLeft,
} satisfies Record<
  Props["variant"],
  React.FunctionComponent<React.SVGProps<SVGSVGElement>>
>;

export const TopBar = ({
  variant,
  title,
  titleTag: TitleTag = "h1",
  onClick,
}: Props) => {
  const isBack = variant === "back";

  const ariaLabel = variant === "close" ? "Закрыть" : "Назад";

  if (isBack) {
    return (
      <Button variant="text" onClick={onClick}>
        <Icon component={VariantToIconMap[variant]} />
        {title}
      </Button>
    );
  }

  return (
    <div className={styles.root}>
      <IconButton
        onClick={onClick}
        component={VariantToIconMap[variant]}
        aria-label={ariaLabel}
      />
      <TitleTag className={styles.title}>{title}</TitleTag>
    </div>
  );
};
