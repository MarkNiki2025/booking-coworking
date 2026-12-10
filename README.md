# CoWork: бронювання коворкінгу

Тестове завдання Full-stack trainee. Користувач бронює столи й переговорні кімнати на певний час, адміністратор керує приміщеннями. Дві активні броні одного приміщення не можуть перетинатися.

| Frontend (`frontend/`) | Next.js 16 (App Router), TypeScript, Tailwind CSS 4, shadcn/ui (Base UI), Zustand, next-intl, Zod  |
| Backend (`backend/`)   | NestJS 12, TypeScript, Prisma 7, MySQL 8, class-validator, Swagger
| Авторизація            | JWT (access) + refresh-токен з ротацією, обидва в HttpOnly cookie 

> **Чому MySQL, а не PostgreSQL.** Заміну погоджено з ментором. Prisma працює з MySQL через MariaDB driver adapter, правила й захист від конфліктів не залежать від СУБД.

## Запуск

Потрібні Node.js 22+ і Docker.

```bash
# 1. База даних (MySQL у Docker)
cp .env.example .env
docker compose up -d

# 2. Backend: http://localhost:4000, Swagger: http://localhost:4000/docs
cd backend
cp .env.example .env          # set JWT_ACCESS_SECRET to a long random string
npm install                   # also runs prisma generate
npm run db:migrate            # applies migrations
npm run db:seed               # test accounts and 5 rooms
npm run start:dev

# 3. Frontend: http://localhost:3000
cd ../frontend
cp .env.example .env.local
npm install
npm run dev
```

### Змінні середовища

- `./.env.example`: параметри контейнера MySQL для `docker-compose.yml`.
- `backend/.env.example`: `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_ACCESS_TTL` (с), `REFRESH_TOKEN_TTL_DAYS`, `PORT`, `FRONTEND_URL` (для CORS).
- `frontend/.env.example`: `NEXT_PUBLIC_API_URL` (за замовчуванням `http://localhost:4000`).

## Тестові акаунти

Створюються командою `npm run db:seed`. Повторний запуск seed скидає їм пароль і роль.

| Роль | Email | Пароль |
|---|---|---|
| Admin | `iryna@example.com` | `support123` |
| User | `user@cowork.local` | `User123!` |

Також seed створює 5 приміщень: переговорні Alpha, Beta, Gamma і столи «Стіл 1», «Стіл 2».

## Тести

```bash
cd backend
npm run test        # unit tests
npm run test:e2e    # e2e: needs MySQL running and the seed applied
```

Обов'язкові тести із завдання:

| Сценарій | Де |
|---|---|
| Паралельне бронювання того самого часу: вдається лише одне | `test/bookings-concurrency.e2e-spec.ts` |
| Чужу бронь не можна скасувати | `src/api/bookings/services/bookings.service.spec.ts` |
| User не має доступу до адмін-дій | `test/admin-access.e2e-spec.ts` |

Окремо покрито правила часу бронювання, київський час (зокрема перехід на літній час), розрахунки для дашборду, ротацію refresh-токенів і перевірку ролей.

## Як вирішено конфлікти бронювання

Правила перевіряє бекенд. Фронтенд лише не пропонує заздалегідь недійсних варіантів.

**1. Правила часу** (`booking-rules.ts`):
- крок 30 хвилин;
- тривалість від 30 хвилин до 4 годин;
- з 09:00 до 20:00 за `Europe/Kyiv`;
- не в минулому.

Дати зберігаються в UTC, а перевірки виконуються в київському часі з урахуванням переходу на літній час.

**2. Перетин.** Інтервали напіввідкриті, `[start, end)`. Дві броні конфліктують, якщо `a.start < b.end && b.start < a.end`. Тому 10:00–11:00 і 11:00–12:00 не перетинаються. Скасовані броні не враховуються, тож скасування звільняє час.

**3. Одночасні запити.** Створення броні виконується в одній транзакції:
1. `SELECT … FROM Room WHERE id = ? FOR UPDATE` блокує рядок приміщення. Другий запит на те саме приміщення чекає, доки перша транзакція не завершиться, а броні інших приміщень не блокуються.
2. Перевіряється, що приміщення активне: вимкнене бронювати не можна.
3. Шукається активна бронь, що перетинається з новою. Рівень ізоляції `READ COMMITTED`, тож після очікування на блокування транзакція бачить щойно створену чужу бронь.
4. Якщо конфлікту немає, бронь створюється.

У результаті з двох одночасних запитів на той самий час успішним буде лише один. Інший отримає `409 BOOKING_CONFLICT`.

**4. Підказка вільного часу.** Разом із `409` бекенд повертає `suggestions`: до трьох найближчих вільних слотів тієї ж тривалості в той самий день. Модальне вікно показує їх кнопками: «Цей час щойно зайняли. Найближчі вільні: 15:00–16:00…».

**5. Скасування.** Користувач скасовує лише свою бронь і не пізніше ніж за 1 годину до початку, адмін — будь-яку бронь, доки вона не закінчилась. Скасування виконується умовним `UPDATE … WHERE status = ACTIVE`, тож подвійний клік чи двоє адмінів одночасно скасують бронь лише один раз.

## Авторизація

- Access-токен (JWT, 15 хв) і refresh-токен (7 днів) зберігаються в HttpOnly cookie, тож JavaScript їх не бачить. Refresh-cookie надсилається лише на `/auth/*`.
- Refresh-токен — випадковий рядок, у базі зберігається лише його хеш. Під час кожного `/auth/refresh` старий токен стає недійсним і видається новий. Якщо хтось пред'явить уже використаний токен, усю сесію буде відкликано, бо це ознака крадіжки.
- Глобальний `JwtAuthGuard` закриває всі маршрути, крім позначених `@Public()`. `RolesGuard` перевіряє `@AdminOnly()`.
- На фронтенді API-клієнт отримує `401 ACCESS_TOKEN_EXPIRED`, один раз оновлює сесію і повторює запит. Паралельні запити чекають на один спільний refresh.

## Структура

```
backend/src/
  api/        feature modules: auth, users, rooms, bookings, dashboard
  common/     guards, decorators, errors, pagination, types, constants, utils (Kyiv time, validation)
  prisma/     PrismaService and the MySQL adapter
frontend/
  app/        routes only (Next.js App Router): [locale]/(app), [locale]/(auth)
  src/pages/  page code: components, hooks, utils for each page
  src/entities/   user, room, booking: types, API, hooks, Zustand store
  src/components/ shared UI: layout, navigation, theme, data states, shadcn/ui
  src/lib/        API client, hooks, Kyiv time helpers
  messages/       uk.json, en.json
```

- **i18n:** українська (без префікса в URL) та англійська (`/en/...`). Вибір мови зберігається в cookie `NEXT_LOCALE`. Помилки бекенду приходять як коди й перекладаються на фронтенді. Дати форматуються в часовому поясі Києва відповідно до мови.
- **Стан:** фільтри, дата, вид, вкладка й сторінка зберігаються в URL. Застарілі запити скасовуються через `AbortController`.
- **UI:** світла й темна теми, skeleton, порожні стани й стани помилки, toast, підтвердження скасування. На мобільному нижня навігація. Модальні вікна закриваються клавішею Esc.



