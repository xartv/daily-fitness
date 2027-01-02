import { Chip } from "@/components/Chip";
import styles from "./ChipGroup.module.css";

interface Option<T> {
  label: string;
  value: T;
}

type Props<T extends string> = {
  options: readonly Option<T>[];
} & (
  | {
      allowDeselect?: false;
      selectedValue: NoInfer<T>;
      onSelect: (value: NoInfer<T>) => void;
    }
  | {
      allowDeselect: true;
      selectedValue: NoInfer<T> | null;
      onSelect: (value: NoInfer<T> | null) => void;
    }
);

export const ChipGroup = <T extends string>({
  options,
  selectedValue,
  allowDeselect,
  onSelect,
}: Props<T>) => {
  return (
    <div className={styles.root}>
      {options.map(({ value, label }) => {
        const onClick = () => {
          if (allowDeselect && value === selectedValue) {
            onSelect(null);
            return;
          }

          onSelect(value);
        };

        return (
          <Chip
            key={value}
            isSelected={selectedValue === value}
            onClick={onClick}
          >
            {label}
          </Chip>
        );
      })}
    </div>
  );
};
