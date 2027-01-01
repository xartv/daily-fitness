import { TopBar } from "@/components/TopBar";

export const HealthPage = () => {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        width: "300px",
      }}
    >
      <TopBar onClick={() => {}} title="Неделя" variant="back" />
      <TopBar onClick={() => {}} title="Добавить упражнение" variant="close" />
      <TopBar onClick={() => {}} title="Новое упражнение" variant="back-icon" />
    </div>
  );
};
