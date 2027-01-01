# Daily Fitness

Веб-приложение для планирования и учёта силовых тренировок. Пользователь регистрируется, планирует тренировки на неделю, собирает каждую тренировку из упражнений (из готового каталога или своих) и задаёт для каждого упражнения подходы, повторения и рабочий вес.

Проект учебный: автор — фронтенд-разработчик. Цель — пройти полный продакшн-цикл самому: бэкенд, БД, Docker, nginx, деплой на свой VPS.

## Как работать с Codex в этом проекте

- **Большую часть кода автор пишет сам.** Не пиши и не правь код, пока об этом явно не попросили. На вопрос «как сделать X» сначала объясни подход и дай направление, а готовую реализацию — только по запросу.
- **Бэкенд, БД и DevOps объясняй подробнее.** Автор сильный во фронтенде, но новичок в бэкенде. Если предлагаешь бэкенд- или инфраструктурное решение, кратко поясни *почему* так (безопасность, производительность, принятая практика). Азы React объяснять не нужно.
- Когда пишешь код по просьбе, держись стиля и структуры, которые уже есть в репозитории, а не вводи свои паттерны.
- Отвечай на русском. Код, идентификаторы и комментарии в коде — на английском.

## Объём MVP

1. **Регистрация и вход**: email и пароль, выход, восстановление сессии после перезагрузки страницы.
2. **Каталог упражнений**:
   - заранее подготовленный глобальный список (seed), у каждого упражнения есть название, группа мышц, тип снаряда (штанга, гантели, тренажёр, собственный вес…) и флаг «учитывается ли вес»;
   - пользователь может создать своё упражнение с любым названием. Оно видно только ему.
3. **Недельный план**:
   - просмотр недели (пн–вс) и переключение на предыдущую/следующую;
   - на любой день можно добавить одну или несколько тренировок;
   - в тренировке упорядоченный список упражнений.
4. **Подходы**: у каждого упражнения в тренировке список подходов. У каждого подхода своё число повторений и свой вес (кг), если упражнение предполагает вес. Подходы могут отличаться друг от друга (например, пирамида 60×10, 70×8, 80×6).

**Не входит в MVP** (на потом): отметка «выполнено» и фактические результаты против плана, шаблоны и копирование недели, прогресс и графики, таймер отдыха, PWA/офлайн, соцлогин, восстановление пароля по email.

## Стек

### Фронтенд (`apps/web`)
- React + TypeScript, Vite
- TanStack Query (react-query) для всего серверного состояния (данные API)
- Zustand только для клиентского состояния: access-токен, текущий пользователь, выбранная неделя, UI-состояние. Серверные данные в Zustand не дублировать.
- CSS Modules
- React Router
- Формы: react-hook-form + `@hookform/resolvers/zod` со схемами из `packages/shared`
- UI **mobile-first**: основной сценарий — телефон в зале. Язык интерфейса — русский, без i18n.

### Бэкенд (`apps/api`)
- Node.js (актуальная LTS) + TypeScript
- **Fastify**, валидация запросов и ответов через **Zod** (`fastify-type-provider-zod`)
- PostgreSQL 18 + **Prisma ORM 8.0.1**. Переход описан в [этапе 1.5](./docs/plans/stage-1-5-prisma-8-migration.md). Клиент создаётся через `createClient()` один раз на экземпляр Fastify и доступен как `app.db`.
- Аутентификация: JWT access + refresh (подробности ниже), хеширование паролей через `argon2`
- Плагины: `@fastify/cookie`, `@fastify/cors` (только для dev), `@fastify/helmet`, `@fastify/rate-limit` (на эндпоинты auth)
- Логирование: pino (встроен в Fastify)

### Общее (`packages/shared`)
- Zod-схемы и выведенные из них TS-типы для DTO (запросы и ответы API). Используются и в API, и на фронте. Это единый источник правды для контракта.

### Инструменты
- pnpm workspaces (монорепо)
- Oxlint (один конфиг в корне на всё монорепо, type-aware правила через tsgolint) + Prettier
- Vitest для юнит-тестов; для интеграционных тестов API — `fastify.inject()` на тестовой БД

## Целевая структура репозитория

```
daily-fitness/
├── apps/
│   ├── web/                # React SPA (Vite)
│   │   └── src/
│   │       ├── api/        # fetch-клиент, react-query хуки
│   │       ├── features/   # auth, exercises, week-plan, workout
│   │       ├── components/ # переиспользуемые UI-компоненты
│   │       ├── stores/     # zustand
│   │       └── pages/
│   └── api/                # Fastify
│       ├── migrations/     # Prisma 8 migration packages and snapshots
│       ├── prisma.config.ts
│       └── src/
│           ├── prisma/     # contract.prisma, contract.json, contract.d.ts, db.ts, seed.ts
│           ├── modules/    # auth, users, exercises, workouts: routes + service
│           ├── plugins/    # prisma, auth (декоратор authenticate), error handler
│           ├── config/     # env через zod
│           └── server.ts
├── packages/
│   └── shared/             # zod-схемы и типы DTO
├── docker/                 # Dockerfile'ы, конфиг nginx
├── docker-compose.yml      # локальная разработка (postgres)
├── docker-compose.prod.yml # прод
└── AGENTS.md
```

Бэкенд-модуль устроен так: `*.routes.ts` описывает HTTP (схемы, статусы) и вызывает `*.service.ts`, где лежит бизнес-логика и работа с Prisma. Роуты не обращаются к Prisma напрямую.

## Модель данных (черновик)

```
User            id, email (unique), passwordHash, createdAt
RefreshToken    id, userId, tokenHash, expiresAt, revokedAt, createdAt
Exercise        id, name, muscleGroup?, equipment?, tracksWeight (bool),
                ownerId? (null = глобальное из каталога, иначе — кастомное пользователя)
Workout         id, userId, date (Date, PostgreSQL DATE), title?, notes?, order, createdAt
WorkoutExercise id, workoutId, exerciseId, order, notes?
WorkoutSet      id, workoutExerciseId, order, reps (int), weightKg (Decimal?, null если без веса)
```

Решения:
- Кастомное упражнение — это запись `Exercise` с `ownerId = userId`, а не свободный текст в тренировке. Так его можно переиспользовать и позже строить статистику.
- Каталог для пользователя = `ownerId IS NULL OR ownerId = currentUser`.
- `date` хранится как `DATE` без времени, чтобы не было проблем с часовыми поясами. «Неделя» не отдельная сущность, а диапазон дат пн–вс, который считает фронт.
- Вес в кг, `Decimal(precision: 6, scale: 2)`: блины бывают по 1.25 кг, float для этого не годится.
- Все связи от `Workout` вниз удаляются каскадно.
- **Каждый запрос к данным фильтруется по `userId` из токена.** Чужие ресурсы должны отдавать 404.

## API (черновик)

Все роуты под префиксом `/api`.

```
POST   /auth/register
POST   /auth/login
POST   /auth/refresh              # по refresh cookie → новый access (+ ротация refresh)
POST   /auth/logout
GET    /me

GET    /exercises                 # глобальные + свои, ?search=&muscleGroup=
POST   /exercises                 # создать кастомное
PATCH  /exercises/:id             # только свои
DELETE /exercises/:id             # только свои

GET    /workouts?from=YYYY-MM-DD&to=YYYY-MM-DD   # тренировки недели со вложенными упражнениями и подходами
POST   /workouts
GET    /workouts/:id
PATCH  /workouts/:id
DELETE /workouts/:id
PUT    /workouts/:id/exercises    # целиком заменить упражнения и подходы тренировки (в транзакции)
```

`PUT` для содержимого тренировки выбран сознательно: форма тренировки на фронте редактируется целиком, и отправлять всё дерево одним запросом в транзакции проще и надёжнее, чем десятки мелких CRUD-запросов на подходы.

Ошибки возвращаются в едином формате: `{ error: { code: string, message: string, details?: unknown } }`.

## Аутентификация (JWT access + refresh)

- **Access-токен**: JWT живёт ~15 минут и хранится **только в памяти** (Zustand), не в localStorage. Передаётся в `Authorization: Bearer ...`.
- **Refresh-токен**: случайная строка (не JWT) живёт ~30 дней и хранится в cookie `httpOnly; Secure; SameSite=Strict; Path=/api/auth`. В БД лежит только её хеш.
- **Ротация**: при каждом `/auth/refresh` старый refresh отзывается и выдаётся новый. Если приходит уже отозванный токен, это признак кражи: отзываются все refresh-токены пользователя.
- **Фронт**: при старте приложения вызывает `/auth/refresh`, чтобы восстановить сессию. Fetch-клиент на `401` один раз пробует refresh и повторяет запрос. Параллельные запросы должны ждать один общий refresh, а не запускать свой каждый.
- Секреты (`JWT_SECRET` и т.п.) берутся из env и валидируются через zod при старте.
- На `/auth/login` и `/auth/register` действует rate-limit.

## Локальная разработка

- Postgres поднимается через `docker compose up -d`. API и web запускаются локально через `pnpm dev`.
- Vite проксирует `/api` → `http://localhost:<api-port>`, чтобы фронт и API были на одном origin, как в проде (cookie работают без CORS-плясок).
- `.env.example` лежит в каждом приложении, реальные `.env` в git не попадают.
- Корневой `prisma.config.ts` управляет скиллами в `.agents/skills`. Для проверки используй `pnpm exec prisma skills list`. ORM настроена в `apps/api/prisma.config.ts`, поэтому команды для БД запускай через `pnpm -F @daily-fitness/api exec prisma`.

- Версия Node зафиксирована в `.nvmrc` (`nvm use`), версия pnpm — в поле `packageManager` корневого `package.json`.

### Команды

Запускаются из корня репозитория:

```bash
pnpm install              # install dependencies for all packages
pnpm lint                 # oxlint for the whole monorepo (type-aware)
pnpm typecheck            # tsc in every package that has a typecheck script
pnpm format               # prettier --write .
pnpm format:check         # prettier --check . (for CI)
pnpm -r build             # build all packages
pnpm dev                  # run dev script in every package in parallel (api + web)

pnpm -F web dev           # Vite dev server
pnpm -F web build         # typecheck + production build of the SPA
pnpm -F <pkg> add <dep>   # add a dependency to a specific package
```

Общие версии зависимостей (`zod`, `typescript`, `@types/node`) задаются в `catalog` в `pnpm-workspace.yaml`, в пакетах указывается `"catalog:"`.

#### API и база

```bash
docker compose up -d                          # start Postgres (127.0.0.1:5433)
cp apps/api/.env.example apps/api/.env        # once, on a fresh clone

pnpm -F @daily-fitness/api dev                               # API with watch (tsx, loads apps/api/.env)
pnpm -F @daily-fitness/api typecheck                         # tsc for the API only
```

Клиент и CLI используют `dbEnv.DATABASE_URL`. Модуль `src/config/load-env.ts` читает `apps/api/.env`, если файл существует. Переменные процесса имеют приоритет. До первой миграции достаточно проверить `GET /api/health`. Предупреждение `CONTRACT.SIGNATURE_MISSING` на пустой БД ожидаемо.

**Работа с контрактом** описана в [памятке API](./apps/api/prisma-8.md). Редактируй `apps/api/src/prisma/contract.prisma`. После изменений запускай `pnpm -F @daily-fitness/api contract:emit` и коммить исходник вместе с `contract.json` и `contract.d.ts`. Генерация не меняет БД.

С этапа 2 для изменения схемы создай пакет миграции и проверь SQL. Подставь имя изменения и каталог пакета из вывода CLI.

```bash
pnpm -F @daily-fitness/api exec prisma migration plan --name <name>
pnpm -F @daily-fitness/api exec prisma migration show <dir>
```

Проверь SQL перед применением. На свежем клоне с готовыми миграциями начни сразу с команд ниже после настройки окружения и запуска Postgres.

```bash
pnpm -F @daily-fitness/api exec prisma db migrate
pnpm -F @daily-fitness/api exec prisma db verify
pnpm -F @daily-fitness/api db:seed                 # from stage 2
pnpm -F @daily-fitness/api exec prisma studio      # optional
```

`db:seed` — скрипт пакета API из [этапа 2](./docs/plans/stage-2-data-model-and-seed.md). Скрипт будет использовать ту же конфигурацию БД через фабрику клиента. Команда `test` появится на этапе 5.

## Продакшн и деплой

Цель — самостоятельный хостинг на VPS:

- **docker-compose.prod.yml**: `postgres` (volume для данных, наружу не публикуется), `api` (multi-stage Dockerfile, запускается от non-root пользователя), `nginx`.
- **nginx**: раздаёт собранную статику `apps/web` (SPA fallback на `index.html`, долгий кеш для хешированных ассетов) и проксирует `/api` → `api`. Фронт и API живут на одном домене.
- **HTTPS**: Let's Encrypt (certbot), редирект с HTTP на HTTPS, HSTS.
- **Миграции** на проде: до запуска нового API выполнить в отдельном контейнере с CLI Prisma 8 `prisma db migrate --no-advance-ref`, затем `prisma db verify`. При первом деплое запустить seed. Ошибка любого шага останавливает деплой.
- **Бэкапы**: `pg_dump` по крону с ротацией; хранить копию вне VPS.
- **Сервер**: SSH только по ключу, firewall (ufw) с открытыми только 22/80/443.
- Позже: CI/CD через GitHub Actions (линт, тесты, сборка образов, деплой по SSH), healthcheck-эндпоинт `/api/health`.

## Работа над дизайном

- Рабочая дизайн-система находится в [docs/design](./docs/design/README.md). Начинай с [каталога](./docs/design/index.html) и [аудита](./docs/design/audit.md). Снимки `components.html` и `mvp-screens.html` сохраняй для сравнения. Используй локальные материалы по умолчанию. Обращайся к Figma по просьбе автора или когда для задачи нужны отсутствующие в репозитории сведения.
- По задаче на дизайн Codex проектирует сценарии и UI, делает интерактивные HTML-макеты в `docs/design/`, переиспользует компоненты, показывает варианты и необходимые состояния. Проверяет макеты в браузере на 320 и 390 px, в том числе фокус и длинные подписи. Отделяй новые предложения от согласованных решений.
- Автор выбирает и утверждает дизайн, самостоятельно реализует React, API и инфраструктуру. Задача на макет разрешает менять файлы прототипа. Для изменений кода приложения нужна отдельная явная просьба. При ревью Codex сравнивает реализацию с утверждённым макетом и отмечает расхождения.
- При изменении [tokens.json](./docs/design/tokens.json) запускай `node docs/design/sync-tokens.mjs`, затем `node docs/design/sync-tokens.mjs --check`. Обновляй документацию и примеры состояний. Новые стили оболочки каталога не переноси в приложение.

### Использование плагинов

- **UI/UX Designer** используй при проектировании сценариев, визуальной иерархии, компонентов и структуры токенов. Выбирай навыки под конкретную задачу.
- **Modern Web Guidance** применяй перед работой с HTML, CSS и клиентским JavaScript, в том числе в макетах и React. Найди рекомендации по нужным возможностям браузера, учти поддержку и доступность, затем сверь результат. При техническом аудите отделяй подтверждённые проблемы от необязательных улучшений.
- **Chrome DevTools** используй для проверки макетов и реализации в браузере. Проверяй размеры, переполнение, состояния, порядок фокуса и доступные имена элементов. Для повторяемых проверок можно использовать Playwright.
- **Figma** подключай по просьбе автора или если нужных сведений нет в локальных материалах. Для повседневной работы используй каталог в `docs/design`.

### Токены в коде
- Токены живут в `apps/web/src/styles/tokens.css` как CSS-переменные (`--color-bg-page`, `--color-bg-surface`, `--color-accent`, `--radius-card`, `--space-16`…). Значения берутся из `tokens.json` дизайн-системы. Первое слово ключа должно совпадать с группой в JSON (`color`, `font`, `space`, `size`, `radius`, `border`, `outline`). Затем указывай свойство, роль или значение и при необходимости состояние. См. [правила именования](./docs/design/README.md#обновление-токенов).
- В `*.module.css` используются только `var(--…)`: никаких hex, rgb и «магических» радиусов. Новый цвет или размер сначала добавляется в дизайн-систему.

### UI-компоненты
Иконки храни отдельными SVG в `apps/web/src/assets/icons/` и импортируй напрямую как React-компоненты через `vite-plugin-svgr` с суффиксом `?react`. Для одноцветных иконок используй `currentColor`, размер задавай через `--size-icon` в CSS Modules. Декоративные иконки скрывай от скринридера через `aria-hidden="true"`, а кнопке без текста давай доступное имя.

Базовые компоненты реализуй на нативном HTML. Для сложного интерактивного поведения выбрана **Base UI** (`@base-ui/react`). Подключи её при первой необходимости. Используй примитивы внутри наших компонентов в `apps/web/src/components/`, сохраняя CSS Modules и токены проекта. Учебный разбор первого сложного компонента описан в [шаге 5.3](./docs/plans/stage-3-web-skeleton.md#53-выбор-примитивов).

Названия и props совпадают с макетом: `Button` (variant: primary | outline | add | slot | text), `TopBar` (variant: back | close | back-icon), `DayHeader`, `WorkoutCard`, `ExerciseCard`, `ExerciseListItem`, `SetRow`, `Chip`. Базовые компоненты лежат в `components/`, доменные — в соответствующей `features/*`.

### Правила интерфейса
- Подход записывается как `60 × 10` (кг без единицы), без веса — `12 повт.`; дробный вес через запятую.
- Обращение на «ты», кнопки — инфинитив («Добавить подход»).
- Нажимаемые элементы не меньше 44px; одна `primary`-кнопка на экран.
- Фокус: кольцо 2px `color-accent`; `outline: none` без замены запрещён.

## Соглашения

- TypeScript `strict`, без `any` (при необходимости используй `unknown` и сужение типа).
- Контракт API описывается только в `packages/shared`. Если меняется ответ API, сначала меняется схема там.
- Query keys в react-query задаются через фабрики, например `workoutKeys.week(from, to)`. После мутаций инвалидируются соответствующие ключи.
- Имена файлов: компоненты в `PascalCase.tsx`, стили рядом в `Component.module.css`, остальное в `kebab-case.ts`.
- Язык UI-текстов — русский, пишутся прямо в компонентах.
