# Этап 1.5. Переход с Prisma 7.10.1 на Prisma 8.0.1

[Общий план](./implementation-plan.md) · [Исходная настройка API](./stage-1-api-skeleton.md) · [Следующий этап — модели и seed](./stage-2-data-model-and-seed.md)

**Цель** — заменить инструменты и клиент БД, сохранив поведение Fastify. Первую миграцию с шестью моделями создаём и проверяем на этапе 2.

В репозитории после этапа 1 есть пустая `apps/api/prisma/schema.prisma`. Миграций ещё нет. Клиент используется в `src/plugins/prisma.ts` и `src/routes/health.routes.ts`. Поэтому для PostgreSQL 18 выбираем новый PSL-контракт. Для проекта с данными порядок перехода был бы другим.

Все команды запускай из корня монорепозитория. Пути внутри пакета ниже указаны относительно `apps/api`.

---

## Шаг 1. Зафиксировать исходное состояние

- [ ] Сохрани текущие правки отдельно от миграции. Запиши исходный коммит, создай ветку для перехода. Оставь возможность вернуть исходные манифесты, конфиг и lock-файл вместе.
- [ ] Проверь `node -v`, `pnpm -v`, `pnpm -F @daily-fitness/api exec tsc -v`. Для ветки Node 24 нужен минимум 24.11. В `.nvmrc` закреплена только мажорная версия. Проверь TypeScript в strict-режиме на реальном проекте.
- [ ] Проверь адрес подключения в окружении и `.env`. Ожидается локальная база `fitness` на порту 5433. Секреты в отчёт не копируй.

```bash
docker compose up -d
docker compose ps
docker compose exec postgres psql -U fitness -d fitness -c '\dt'
pnpm -F @daily-fitness/api exec prisma --version
pnpm -F @daily-fitness/api db:generate
pnpm typecheck
pnpm lint
pnpm audit
pnpm -F @daily-fitness/api dev
```

В другом терминале проверь `curl -i localhost:3000/api/health`. Запиши статус, тело ответа и результаты аудита для сравнения. Останови API перед заменой клиента.

**Когда менять план**. Если найдёшь прикладные таблицы, данные или историю миграций, выясни их происхождение. Для существующей базы используй [переход с сохранением схемы и данных](https://www.prisma.io/docs/guides/upgrade-prisma-orm/postgresql) с резервной копией и репетицией на копии БД. Для нашей пустой базы шаг `db sign` не нужен. Он мог бы задать неверную исходную точку для первой миграции.

---

## Шаг 2. Заменить зависимости и скрипты

**Что сделать**

1. Сверь доступность целевого релиза `8.0.1` для `prisma` и `@prisma/orm-postgres` через `npm view <package>@8.0.1 version`. Используй одну точную версию линейки Prisma.
2. Убери `postinstall` и `db:generate`, вызывающие `prisma generate`, до следующего запуска установки. Сохрани `dev` и `typecheck`.
3. Для образца создай отдельный временный pnpm-пакет вне монорепозитория. Только в нём выполни `pnpm dlx prisma@8.0.1 orm init --yes --target postgres --authoring psl`. Сравни полученные файлы с API. Это позволит сохранить текущий `.env`, конфигурацию монорепозитория и плагины Fastify.
4. Обнови `package.json` API за один проход. Удали `@prisma/client` и `@prisma/adapter-pg`. Оставь CLI `prisma` в devDependencies. По [образцу проекта для PostgreSQL](https://www.prisma.io/docs/guides/deployment/docker) добавь `@prisma/orm-postgres`, `@prisma/orm-framework`, `@prisma/orm-family-sql`, `@prisma/orm-target-postgres` и `@prisma/orm-toolchain`. Сверь версии `pg`, `@types/pg` и `temporal-polyfill` с шаблоном. Типы нужны только для разработки. Сохрани имеющуюся загрузку окружения средствами Node.
5. Выполни `pnpm install`. Сравни `pnpm audit` и `pnpm audit --prod` с исходным состоянием. Для новых предупреждений проверь цепочки через `pnpm why -r <package>`. Пересмотри `allowBuilds` в `pnpm-workspace.yaml` по фактическим зависимостям. Разрешай install-скрипты только после проверки их назначения.

**Проверка**

`pnpm -F @daily-fitness/api exec prisma --version` показывает целевой CLI. Установка проходит без старого генератора. Проверь diff манифестов и `pnpm-lock.yaml`. До замены импортов в шаге 4 ошибки типов старого клиента ожидаемы.

---

## Шаг 3. Подготовить контракт и CLI

- [ ] В `src/prisma/contract.prisma` сохрани заголовок `// use prisma-8` и блок `capabilities` с `+postgres18` и `+postgresDriver`. Убери демонстрационные модели.
- [ ] Настрой `prisma.config.ts` по шаблону v8. Укажи источник PSL, выходные файлы в `src/prisma`, каталог `migrations` и подключение `db.connection` из `DATABASE_URL`. Сохрани условное чтение `apps/api/.env`. Переменные процесса должны работать в Docker без файла.
- [ ] Выполни `pnpm -F @daily-fitness/api exec prisma contract emit`. Проверь `src/prisma/contract.json` и `src/prisma/contract.d.ts`. Повторный запуск без изменений должен давать те же файлы. Коммить оба вместе с исходным контрактом.
- [ ] Если CLI не принимает контракт без моделей, перенеси описание шести настоящих моделей из шагов 2–3 этапа 2 сюда. Повтори `contract emit`. Создание постоянной миграции оставь в этапе 2.
- [ ] Проверь загрузку JSON при запуске через `tsx`, настройки `resolveJsonModule` и `include` в `tsconfig.json`. Убедись, что форматтер не переписывает результат генерации. Исключения для артефактов ограничь конкретными файлами.

**Почему так**

[Контракт](https://www.prisma.io/docs/orm/contract-authoring/the-data-contract) описывает структуру БД. Клиент читает JSON во время выполнения, а TypeScript использует декларации. Генерация этих файлов не меняет таблицы. В CI можно повторить генерацию и проверить отсутствие расхождений с git.

---

## Шаг 4. Подключить клиент к Fastify

1. В `src/prisma/db.ts` создай фабрику клиента из `@prisma/orm-postgres/runtime`, типизированного контракта и строки подключения. Используй `dbEnv.DATABASE_URL` из `src/config/db-env.ts`, как в `prisma.config.ts`. Фабрика пригодится API, seed и тестам.
2. В `src/plugins/prisma.ts` создавай один экземпляр на приложение. Сохрани `fastify-plugin`, декоратор `app.prisma` и расширение `FastifyInstance`. Тип выведи из фабрики. Сохрани ленивое подключение и дождись `db.close()` в `onClose`. При передаче URL пулом управляет клиент.
3. В `src/routes/health.routes.ts` замени `$queryRaw` на выполнение `SELECT 1` через SQL API v8. Сохрани URL, схемы ответов, логирование и статус 503 при недоступности БД.
4. После замены импортов убери пустую `prisma/schema.prisma` и устаревшие исключения `apps/api/src/generated` в `.gitignore`, `.prettierignore` и `.oxlintrc.json`, если они относились только к Prisma 7. Проверяй на чистой установке без оставшихся файлов старого генератора.

**Проверка**

Запусти `pnpm -F @daily-fitness/api dev`. Во втором терминале проверь сценарии по порядку. Останавливай только локальный сервис разработки.

| Действие | Ожидаемый результат |
| --- | --- |
| `curl -i localhost:3000/api/health` | 200 и прежнее тело ответа |
| `docker compose stop postgres` и повтор запроса | 503 с кодом `SERVICE_UNAVAILABLE`, API остаётся запущенным |
| `docker compose start postgres`, дождаться `healthy` и повторить запрос | 200 без перезапуска API |
| Ctrl+C в терминале API | Процесс завершился, пул закрыт |

До первой миграции на пустой БД возможно предупреждение об отсутствии подписи контракта. Успешный `SELECT 1` проверяет доступность БД. Соответствие схемы контракту проверим на этапе 2 через [`db verify`](https://www.prisma.io/docs/cli/db-verify).

---

## Шаг 5. Проверить результат и зафиксировать переход

- [ ] Проходят `pnpm typecheck`, `pnpm lint`, `pnpm format:check` и `pnpm -r build` для пакетов со сборкой. Отдельно проверен запуск API через `tsx`.
- [ ] После `pnpm install --frozen-lockfile` клиент работает без генератора v7. Повторный `contract emit` не меняет артефакты.
- [ ] Сверены зависимости, lock-файл, конфигурация и контракт. Нет секретов, изменений в DTO, миграций и ссылок из кода на старый клиент.
- [ ] В [AGENTS.md](../../AGENTS.md) обновлён статус версии, а в общем плане отмечен этап 1.5. Переходи к [этапу 2](./stage-2-data-model-and-seed.md).

**Откат до этапа 2**. Если проверки выявили блокирующую проблему, сохрани результаты в ветке миграции и вернись к исходной версии проекта. Восстанови зависимости по исходному lock-файлу, запусти `pnpm -F @daily-fitness/api db:generate` и повтори health check. На этом этапе структура БД не меняется. После появления прикладных данных возврат к старому коду потребует отдельного плана совместимости схем.

## Что почитать

- [Что изменилось в Prisma 8](https://www.prisma.io/docs/orm/coming-from-prisma-orm-7) — замены команд и операций.
- [Клиент и управление соединениями](https://www.prisma.io/docs/orm/reference/transactions-and-runtime) — создание клиента, владение пулом и закрытие.
- [Docker и PostgreSQL](https://www.prisma.io/docs/guides/deployment/docker) — состав образа и применение миграций в контейнере.
