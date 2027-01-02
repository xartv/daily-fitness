import { ChipGroup } from "@/components/ChipGroup";
import { useState } from "react";

const options = [
  {
    value: "Chest",
    label: "Грудь",
  },
  {
    value: "Back",
    label: "Спина",
  },
  {
    value: "Legs",
    label: "Ноги",
  },
  {
    value: "Shoulders",
    label: "Плечи",
  },
  {
    value: "Arms",
    label: "Руки",
  },
  {
    value: "Press",
    label: "Я",
  },
] as const;

export const HealthPage = () => {
  const [selected, setSelected] = useState<
    (typeof options)[number]["value"] | null
  >(null);

  return (
    <fieldset
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        maxWidth: "500px",
      }}
    >
      <legend>Группа мышц</legend>

      <ChipGroup
        options={options}
        selectedValue={selected}
        onSelect={setSelected}
        allowDeselect
      />
    </fieldset>
  );
};
