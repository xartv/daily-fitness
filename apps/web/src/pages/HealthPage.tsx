import { Button } from "../components/Button/Button";
import { Icon } from "../components/Icon/Icon";
import Plus from "@/assets/icons/plus.svg?react";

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
      <Button variant="primary">
        <Icon component={Plus} />
        Добавить упражнение
      </Button>
      <Button variant="outline">Создать свое упражнение</Button>
      <Button variant="add">
        <Icon component={Plus} />
        Добавить подход
      </Button>
      <Button variant="slot">
        <Icon component={Plus} />
        Добавить тренировку
      </Button>
    </div>
  );
};
