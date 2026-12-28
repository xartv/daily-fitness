# Prisma 8 в Daily Fitness

Проект использует Prisma ORM 8.0.1 и PostgreSQL 18. Команды запускай из корня монорепозитория. [Этап 1.5](../../docs/plans/stage-1-5-prisma-8-migration.md) описывает переход с Prisma 7, [этап 2](../../docs/plans/stage-2-data-model-and-seed.md) — первую миграцию и наполнение каталога.

## Первый запуск

Установи версию Node из `.nvmrc` и зависимости через `pnpm install --frozen-lockfile`. Скопируй [шаблон](./.env.example) в `apps/api/.env`, только если файла ещё нет.

```bash
docker compose up -d
docker compose ps
pnpm -F @daily-fitness/api dev
```

Во втором терминале выполни `curl -i localhost:3000/api/health`. При доступной БД ожидается 200. До применения первой миграции возможно предупреждение `CONTRACT.SIGNATURE_MISSING`. Не запускай повторную инициализацию проекта для его устранения.

## Где что настроено

| Файл | Назначение |
| --- | --- |
| [Корневой конфиг](../../prisma.config.ts) | Синхронизация скиллов в `.agents/skills`. Состояние показывает `pnpm exec prisma skills list` |
| [Конфиг API](./prisma.config.ts) | Источник PSL-контракта и подключение CLI. Фильтр `-F @daily-fitness/api` выбирает этот пакет |
| [Настройки БД](./src/config/db-env.ts) | Zod проверяет `DATABASE_URL`. [Загрузчик](./src/config/load-env.ts) читает локальный файл, сохраняя приоритет переменных процесса |
| [Контракт](./src/prisma/contract.prisma) | Модели, типы, связи и ограничения. Здесь редактируем структуру данных |
| [Фабрика](./src/prisma/db.ts) | `createClient()` собирает клиент из JSON и типов контракта. Для тестовой БД можно передать URL явно |
| [Плагин Fastify](./src/plugins/prisma.ts) | Создаёт клиент для приложения, публикует его как `app.db` и вызывает `db.close()` в `onClose` |

## После изменения модели

1. Выполни `pnpm -F @daily-fitness/api contract:emit`. CLI проверит контракт и обновит `contract.json` для выполнения запросов и `contract.d.ts` для TypeScript. Оба файла лежат рядом с исходником. Проверь их изменения и добавь в Git вместе с `contract.prisma`.
2. Если изменилась структура БД, создай миграцию. Для первой используй имя `init`. Последующие называй по смыслу изменения.
3. Подставь вместо `<dir>` путь из вывода планировщика. До применения проверь SQL, особенно изменения обязательных полей, удаление столбцов и каскадные действия.

```bash
pnpm -F @daily-fitness/api exec prisma migration plan --name init
pnpm -F @daily-fitness/api exec prisma migration show <dir>
```

## Применение готовых миграций

Когда в репозитории появятся миграции, на свежей базе после настройки окружения начни сразу с этого шага. При разработке выполняй его после проверки SQL.

```bash
pnpm -F @daily-fitness/api exec prisma db migrate
pnpm -F @daily-fitness/api exec prisma db verify
```

Проверь результат в `pnpm -F @daily-fitness/api exec prisma studio`. При создании миграции добавь в Git пакет из `apps/api/migrations/app` и новые снимки из `apps/api/migrations/snapshots`. Скрипт `db:seed` для глобального каталога появится на этапе 2.

На VPS контейнер миграций применяет готовые пакеты через `prisma db migrate --no-advance-ref`, затем выполняет `prisma db verify`. При ошибке останови деплой до запуска новой версии API.
