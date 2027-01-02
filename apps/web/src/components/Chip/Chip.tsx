import styles from "./Chip.module.css";

interface Props {
  isSelected: boolean;
  disabled?: boolean;
  children: string;
  onClick: () => void;
}

export const Chip = ({ isSelected, children, disabled, onClick }: Props) => {
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      disabled={disabled}
      className={styles.root}
      onClick={onClick}
    >
      <span>{children}</span>
    </button>
  );
};
