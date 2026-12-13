# HabitFlow

**Every day is a square. Fill yours.**

HabitFlow is one workspace for tasks, shared project boards, habits, focus
sessions and health logs. Each day you show up becomes a square on your year.

![HabitFlow home, light](frontend/public/shots/dashboard-light.webp)

## Features

- **Tasks:** grouped by when they're due (overdue, today, tomorrow, this
  week), with priorities, tags, projects and **recurring tasks**. Finish one
  and the next occurrence appears.
- **Calendar:** the same tasks on a month grid, with a day panel for adding
  and completing.
- **Project boards:** Kanban with drag and drop, editable columns (any column
  can be the done one), card keys like `WEB-12`, assignees, and **admin,
  editor and viewer roles**.
- **Habits:** daily or n-times-a-week targets, streaks that respect the
  target, a one-click week strip, and a year of history per habit.
- **Focus timer:** a Pomodoro timer that survives reloads, is tied to a task,
  logs automatically, and charts your week.
- **Health:** water against a daily goal, sleep from bedtime to wake time,
  workouts, meals with macros and custom measurements, with 14-day trends.
- **Insights:** a global streak and a year-long activity grid built from
  everything above.
- **Keyboard-first:** a ⌘K command palette, `g` + key navigation, `c` for
  quick add, `?` for the shortcut sheet.
- **CSV export:** tasks, habits, focus and health, safe against spreadsheet
  formula injection.
- **Light and dark**, both designed; responsive down to 360px.

## Stack

| | |
| --- | --- |
| Web | Next.js 16 (App Router, React Compiler), React 19, TypeScript, Tailwind CSS v4, TanStack Query v5, React Hook Form + Zod, Radix UI, cmdk, Hugeicons, @hello-pangea/dnd, date-fns, sonner |
| API | Node.js, Express 5, MongoDB with Mongoose 9, Zod 4 validation, short-lived JWT access tokens and an httpOnly refresh cookie revoked on sign-out, helmet, rate limiting |
| Quality | ESLint 9 flat config, Prettier, `node --test` unit tests for the domain logic (streaks, recurrence, board ordering, CSV, dates) |

## Architecture

```mermaid
flowchart LR
  subgraph Web["Next.js 16 web app"]
    UI["Views + design system"] --> Q["TanStack Query cache"]
    Q --> C["api() client<br/>401 → single-flight refresh"]
  end
  C -- "Bearer access token<br/>httpOnly refresh cookie" --> R
  subgraph API["Express 5 API"]
    R["Router + Zod validate"] --> Ctl["Thin controllers"]
    Ctl --> S["Services<br/>access control, activity"]
    S --> D["Pure domain<br/>streaks · recurrence · ordering · CSV"]
    S --> M["Mongoose models"]
  end
  M --> DB[("MongoDB")]
```

- **Services own the rules.** Controllers only translate HTTP. Every project
  route goes through `loadProject(projectId, userId, need)` with need set to
  read, write, admin or owner.
- **Pure domain modules** (`backend/src/domain`) hold the logic worth
  testing, without the database.
- **One error catalogue** (`constants/errors.js`) and one error handler map
  Mongoose, Zod and JSON errors to consistent `{ error, issues }` responses.
- **Optimistic UI:** checking tasks, check-ins and board moves update at once
  and roll back on failure.

## Running locally

Requirements: Node 20+ and MongoDB 7+.

```bash
# API
cd backend
cp .env.example .env          # set JWT_SECRET and JWT_REFRESH_SECRET
npm install
npm run seed                  # optional: sample data for local development
npm run dev                   # http://localhost:4000

# Web
cd ../frontend
cp .env.example .env.local    # NEXT_PUBLIC_API_URL=http://localhost:4000
npm install
npm run dev                   # http://localhost:3000
```

| Script | API | Web |
| --- | --- | --- |
| Lint | `npm run lint` | `npm run lint` |
| Types | | `npm run typecheck` |
| Tests | `npm test` | |
| Format | `npm run format` | `npm run format` |

A Postman collection covering every endpoint lives in
[`backend/postman`](backend/postman/HabitFlow.postman_collection.json).
Design decisions are in [`DESIGN.md`](DESIGN.md).
