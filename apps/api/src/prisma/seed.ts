import type { Scalars } from "@prisma/orm-postgres/components/runtime";
import type { Models } from "./contract.d.js";
import { createClient } from "./db";

type Exercise = Scalars<Models.public_Exercise>;

const exercises: Exercise[] = [
  {
    id: "e61f580d-ba0c-4a5d-9f8c-cb582795a0fe",
    name: "Жим штанги лёжа",
    equipment: "BARBELL",
    muscleGroup: "CHEST",
    tracksWeight: true,
    ownerId: null,
  },
  {
    id: "0ca34e79-1510-4200-8edb-eefc36ce81d1",
    name: "Жим гантелей лёжа",
    equipment: "DUMBBELL",
    muscleGroup: "CHEST",
    tracksWeight: true,
    ownerId: null,
  },
  {
    id: "be38c265-345e-4575-a553-fe541a49e3d9",
    name: "Отжимания",
    equipment: "BODYWEIGHT",
    muscleGroup: "CHEST",
    tracksWeight: false,
    ownerId: null,
  },
  {
    id: "e5371bbb-3f0a-4acc-8594-d0fa98f7263f",
    name: "Тяга верхнего блока",
    equipment: "MACHINE",
    muscleGroup: "BACK",
    tracksWeight: true,
    ownerId: null,
  },
  {
    id: "eaef91e0-5602-4202-922a-85d258078781",
    name: "Подтягивания",
    equipment: "BODYWEIGHT",
    muscleGroup: "BACK",
    tracksWeight: false,
    ownerId: null,
  },
  {
    id: "91c22ce6-7514-459f-ab1c-7eae0c89f0fb",
    name: "Приседания со штангой",
    equipment: "BARBELL",
    muscleGroup: "LEGS",
    tracksWeight: true,
    ownerId: null,
  },
  {
    id: "9060ced5-77fc-422a-a694-32d6b7b57007",
    name: "Жим ногами",
    equipment: "MACHINE",
    muscleGroup: "LEGS",
    tracksWeight: true,
    ownerId: null,
  },
  {
    id: "ee2778dc-50ea-4446-a815-e5c2dd36fbbe",
    name: "Жим гантелей сидя",
    equipment: "DUMBBELL",
    muscleGroup: "SHOULDERS",
    tracksWeight: true,
    ownerId: null,
  },
  {
    id: "4acc35a3-8683-44e4-bfc2-79d65226642e",
    name: "Сгибание рук с гантелями",
    equipment: "DUMBBELL",
    muscleGroup: "ARMS",
    tracksWeight: true,
    ownerId: null,
  },
  {
    id: "a2df9d2c-54b3-4267-a79b-e1dbdbef7964",
    name: "Скручивания",
    equipment: "BODYWEIGHT",
    muscleGroup: "CORE",
    tracksWeight: false,
    ownerId: null,
  },
];

if (new Set(exercises.map(({ id }) => id)).size !== exercises.length) {
  throw new Error("Duplicate exercise IDs in seed data");
}

const db = createClient();

try {
  await db.transaction(async (tx) => {
    const seedIds = exercises.map(({ id }) => id);

    const result = await tx.orm.public.Exercise.where((ex) => ex.id.in(seedIds))
      .where((ex) => ex.ownerId.isNotNull())
      .first();

    if (result) {
      throw new Error("Существует пользовательское упражнение с таким id");
    }

    for (const ex of exercises) {
      const { equipment, muscleGroup, name, tracksWeight } = ex;

      await tx.orm.public.Exercise.upsert({
        create: ex,
        update: { name, muscleGroup, equipment, tracksWeight },
      });
    }
  });

  console.log(`Было обработано ${exercises.length} упражнений`);
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await db.close();
}
