# Kitabi — A Quiet Book Marketplace

Kitabi is a full-stack book marketplace: discover and search books, browse categories, manage a cart and checkout, list books for sale, request exchanges, and use JWT-based accounts with email verification and password reset.

It is organized as a small monorepo with a **React + Vite** client and an **Express + MySQL** API.

## Features

- **Accounts & authentication**
  - Register, sign in, sign out with JWT + bcrypt.
  - Email verification and password reset (SMTP, with a console fallback for local dev).
  - Edit profile, change password.
  - Server-side session invalidation via a per-user token version (logout, password change/reset).
- **Storefront**
  - Discover/search/filter/sort books, book detail pages, categories.
  - Cart (localStorage) and checkout flow.
  - Digital books, exchange requests, contact page.
- **Sellers & admin**
  - Seller dashboard with listings and orders, create/edit listings.
  - Admin catalog management for books and categories (role-gated).
- **UI**
  - Editorial Tailwind theme, responsive layouts, accessible forms.

## Tech stack

| Layer   | Tools |
| ------- | ----- |
| Client  | React 18, Vite 5, React Router 6, Tailwind CSS 3, Axios, lucide-react |
| Server  | Node.js (ES modules), Express 4, MySQL (mysql2), JWT, bcryptjs, nodemailer, helmet, express-rate-limit |
| Database| MySQL 8 (InnoDB, utf8mb4) |

## Repository structure

```text
.
├─ kitabi/
│  ├─ client/          React + Vite application
│  │  ├─ src/
│  │  │  ├─ components/
│  │  │  ├─ context/   Auth + cart providers
│  │  │  ├─ pages/
│  │  │  └─ services/  API clients (auth, books, listings, orders, ...)
│  │  └─ .env.example  (client env template)
│  └─ server/          Express + MySQL API
│     ├─ scripts/      db init / migrate / seed
│     ├─ src/
│     │  ├─ config/    env + database pool
│     │  ├─ controllers/
│     │  ├─ db/        schema.sql
│     │  ├─ middleware/
│     │  ├─ routes/
│     │  └─ utils/     tokens, mailer, serializers, validators
│     └─ .env.example
└─ README.md
```

## Prerequisites

- Node.js 18 or newer
- MySQL 8 (running locally or reachable from the server)

## Quick start

### 1. Server

```bash
cd kitabi/server
npm install
cp .env.example .env      # Windows: copy .env.example .env
```

Edit `kitabi/server/.env` and set at least `DB_PASSWORD` and a long random `JWT_SECRET`.
Then create and seed the database:

```bash
npm run db:init      # fresh install: creates the database/tables (drops existing tables)
npm run db:migrate   # existing database: adds new auth columns without dropping data
npm run db:seed      # creates the admin account + sample categories/books
npm run dev          # API at http://localhost:5000
```

Health check: `GET http://localhost:5000/api/health`

> `db:init` drops and recreates every table. Use `db:migrate` instead if you already have data.

### 2. Client

```bash
cd kitabi/client
npm install
```

Create `kitabi/client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Then start the app:

```bash
npm run dev          # http://localhost:5173
```

## Environment variables

### Server (`kitabi/server/.env`)

| Variable | Description | Default |
| -------- | ----------- | ------- |
| `PORT` | API port | `5000` |
| `NODE_ENV` | Environment | `development` |
| `CLIENT_ORIGIN` | Allowed CORS origin | `http://localhost:5173` |
| `DB_HOST` / `DB_PORT` | MySQL host/port | `localhost` / `3306` |
| `DB_USER` / `DB_PASSWORD` | MySQL credentials | `root` / empty |
| `DB_NAME` | Database name | `kitabi` |
| `JWT_SECRET` | Token signing secret (required) | — |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `APP_URL` | Public client URL used in email links | `http://localhost:5173` |
| `VERIFY_TTL_HOURS` | Email verification link lifetime | `24` |
| `RESET_TTL_HOURS` | Password reset link lifetime | `1` |
| `SMTP_HOST` / `SMTP_PORT` | SMTP server | empty / `587` |
| `SMTP_SECURE` | Use TLS (`true`/`false`) | `false` |
| `SMTP_USER` / `SMTP_PASS` | SMTP credentials | empty |
| `MAIL_FROM` | From address for emails | `Kitabi <no-reply@kitabi.local>` |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Seeded admin account | `Kitabi Admin` / `admin@kitabi.local` / `admin12345` |

If `SMTP_HOST` is left empty, verification and reset links are printed to the server console instead of being emailed — handy for local development.

### Client (`kitabi/client/.env`)

| Variable | Description | Default |
| -------- | ----------- | ------- |
| `VITE_API_URL` | Base URL of the API | `http://localhost:5000/api` |

## Available scripts

### Server

| Script | Description |
| ------ | ----------- |
| `npm run dev` | Start API with `node --watch` |
| `npm start` | Start API once |
| `npm run db:init` | Create the database and tables (drops existing tables) |
| `npm run db:migrate` | Add auth columns to an existing `users` table |
| `npm run db:seed` | Seed admin + sample categories/books |

### Client

| Script | Description |
| ------ | ----------- |
| `npm run dev` | Start Vite dev server |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Preview the production build |

## API overview

| Method | Endpoint | Auth | Description |
| ------ | -------- | ---- | ----------- |
| GET | `/api/health` | — | Health check |
| POST | `/api/auth/register` | — | Create account, send verification email |
| POST | `/api/auth/login` | — | Sign in, returns JWT |
| POST | `/api/auth/logout` | Bearer | Invalidate the current session |
| GET | `/api/auth/me` | Bearer | Current user |
| PATCH | `/api/auth/me` | Bearer | Update name/email |
| PUT | `/api/auth/password` | Bearer | Change password (invalidates other sessions) |
| POST | `/api/auth/forgot-password` | — | Send a password reset email |
| POST | `/api/auth/reset-password` | — | Reset password using an emailed token |
| POST | `/api/auth/verify-email` | — | Verify email using an emailed token |
| POST | `/api/auth/resend-verification` | Bearer | Resend the verification email |
| GET | `/api/categories` | — | List categories |
| POST/PUT/DELETE | `/api/categories/:id?` | Admin | Manage categories |
| GET | `/api/books` | — | List/search books |
| GET | `/api/books/:id` | — | Book details |
| POST/PUT/DELETE | `/api/books/:id?` | Admin | Manage books |
| GET/POST | `/api/books/:bookId/reviews` | GET public / POST Bearer | Book reviews |
| PUT/DELETE | `/api/reviews/:id` | Bearer | Edit/delete a review |

Authentication uses `Authorization: Bearer <token>`.

## Authentication flow

1. **Register** — password is hashed with bcrypt (12 rounds); a hashed verification token is stored and emailed.
2. **Verify email** — the emailed token is hashed and matched against the stored value and expiry.
3. **Login** — returns a JWT whose `ver` claim matches the user's `token_version`.
4. **Logout / password change / reset** — bump `token_version`, so older tokens stop working immediately.
5. **Password reset** — a single-use hashed token with an expiry is emailed; on success it is cleared.
6. **Client** — the token is kept in `localStorage` (`kitabi_token`); Axios attaches it and clears it on `401`.

## Demo admin account

After `npm run db:seed`:

- Email: `admin@kitabi.local`
- Password: `admin12345`

Change these values in `kitabi/server/.env` before deploying anywhere real.

## Notes & known limitations

- Cart contents and seller listings/orders use `localStorage` demo services. The database has `listings`, `orders`, and `order_items` tables, but server endpoints for them are not implemented yet.
- Email requires SMTP configuration; otherwise links appear in the server console.
- A few legacy pages (`Catalog`, `BookDetail`, `Dashboard`) are retained but not routed.

## Security notes

- Never commit `.env` files. This repository ignores them.
- Use a long random `JWT_SECRET` and dedicated MySQL credentials.
- Serve the app over HTTPS in production and review CORS/`CLIENT_ORIGIN` settings.

## License

Educational project. Use and adapt freely.
