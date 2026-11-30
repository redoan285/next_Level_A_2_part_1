# EventHive – Event & Ticket Booking Platform 🎉

Express 5 + TypeScript (strict) + PostgreSQL (native `pg`, no ORM) backend.
Feature-based layered architecture: **route → controller → service → repository**
(only repositories run SQL; every query is parameterized).

---

## 📂 Project Structure

```text
├── package.json
├── tsconfig.json
├── .env.example
└── src/
    ├── app.ts                    # App configuration & middleware pipeline
    ├── server.ts                 # Server bootstrap (initDB + listen)
    ├── config/
    │   └── index.ts              # Environment variables loader
    ├── db/
    │   ├── index.ts              # PG pool
    │   ├── schema.repository.ts  # Auto schema creation (initDB)
    │   └── transaction.repository.ts # withTransaction helper
    ├── middleware/
    │   ├── auth.ts               # JWT authentication & RBAC  -> auth(...roles)
    │   ├── validateRequest.ts    # Zod body / params / query validation
    │   ├── globalErrorHandler.ts # Centralized error handler (AppError aware)
    │   ├── logger.ts             # Request logger
    │   └── index.d.ts            # Declaration merging: req.user
    ├── modules/
    │   ├── auth/                 # signup & login
    │   │   ├── auth.route.ts
    │   │   ├── auth.controller.ts
    │   │   ├── auth.service.ts
    │   │   ├── auth.repository.ts
    │   │   ├── auth.validation.ts
    │   │   └── auth.interface.ts
    │   ├── event/                # events CRUD + search
    │   │   └── event.(route|controller|service|repository|validation|interface).ts
    │   └── booking/              # book / list / cancel
    │       └── booking.(route|controller|service|repository|validation|interface).ts
    ├── types/
    │   └── index.ts              # Role type & USER_ROLE constants
    └── utils/
        ├── AppError.ts           # Custom error class
        ├── sendResponse.ts       # Response helper
        └── id.ts                 # :id param schema
```

---

## 🚀 Setup

```bash
npm install
cp .env.example .env     # set DATABASE_URL and JWT_SECRET
npm run dev              # tsx watch
# or
npm start                # tsc build + node dist/server.js
```

Environment variables: `PORT`, `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN` (e.g. `7d`).
Tables (`users`, `events`, `bookings`) are created automatically on start.

---

## 🌐 Endpoints

| # | Method | Path | Access |
|---|--------|------|--------|
| 1 | POST | /api/v1/auth/signup | Public |
| 2 | POST | /api/v1/auth/login | Public |
| 3 | POST | /api/v1/events | Organizer |
| 4 | GET | /api/v1/events?search= | Public |
| 5 | GET | /api/v1/events/:id | Public |
| 6 | PATCH | /api/v1/events/:id | Organizer (owner) |
| 7 | DELETE | /api/v1/events/:id | Organizer (owner) |
| 8 | POST | /api/v1/bookings | Authenticated |
| 9 | GET | /api/v1/bookings | Authenticated |
| 10 | PATCH | /api/v1/bookings/:id/cancel | Authenticated (owner) |

Token header: `Authorization: Bearer <token>` or `Authorization: <token>`.

---

## 🧠 Notes

- `auth(...roles)` middleware: 401 for missing/invalid/expired token, 403 for wrong role.
- Booking, cancel, event update and delete run in DB transactions with `SELECT ... FOR UPDATE`
  on the event row, so concurrent requests can never oversell seats.
- DB-level integrity: `CHECK`, `UNIQUE`, `NOT NULL`, foreign keys, `ON DELETE CASCADE` (bookings).
- `price` / `total_price` are `NUMERIC(.,2)` and returned as strings (e.g. `"1500.00"`).
- Errors never expose stack traces or raw SQL.