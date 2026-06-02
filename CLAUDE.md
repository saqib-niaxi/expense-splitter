# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Expense Splitter — a full-stack web app for splitting shared expenses within groups (Splitwise-style).

## Tech Stack

- **Frontend:** React + Vite, Tailwind CSS v4 (via `@tailwindcss/vite` plugin), React Query, React Router
- **Backend:** Node.js + Express 5, Prisma ORM v5, PostgreSQL
- **Auth:** JWT in `Authorization: Bearer` header, stored in `localStorage`

## Prerequisites

PostgreSQL must be running locally. Update `server/.env`:
```
DATABASE_URL="postgresql://postgres:password@localhost:5432/expense_splitter"
JWT_SECRET="your_secret_here"
PORT=5000
```

Then run the migration: `cd server && npm run db:migrate`

## Dev Commands

### Backend (`server/`)
```bash
npm run dev          # nodemon index.js
npm run db:migrate   # prisma migrate dev
npm run db:studio    # Prisma Studio GUI
```

### Frontend (`client/`)
```bash
npm run dev          # Vite dev server on :5173 (proxies /api → :5000)
npm run build
```

## Architecture

### Backend (`server/`)
- `index.js` — Express entry; registers all routes under `/api`
- `middleware/auth.js` — JWT verify; attaches `req.user = { id, email }`
- `controllers/balances.js` — Core balance algorithm: aggregates `ExpenseSplit` rows, nets pairwise debts, subtracts settlements, then runs greedy simplification to produce minimum transactions
- `prisma/client.js` — Singleton `PrismaClient`; import this everywhere instead of instantiating directly
- Generated Prisma client lives in `node_modules/@prisma/client` (standard location)

### Frontend (`client/src/`)
- `api/index.js` — Axios instance; attaches JWT header on every request; redirects to `/login` on 401
- `hooks/` — React Query wrappers over `api/` calls; mutations invalidate relevant query keys
- `App.jsx` — Hosts `QueryClientProvider`, `BrowserRouter`, and all routes
- `components/ProtectedRoute.jsx` — Checks `localStorage` for token; redirects if missing
- `components/SplitForm.jsx` — Handles EQUAL/CUSTOM split toggle; validates custom amounts sum to total

### Key Data Flow
1. Expense created → backend writes `ExpenseSplit` rows (one per member)
2. Balance endpoint reads all splits + settlements for a group, nets them into `net[userId]`, then simplifies
3. Settlement recorded → backend writes `Settlement` row → balance recalculation automatically reflects it

### Route ↔ Page mapping
| Route | Page |
|---|---|
| `/` | `Dashboard.jsx` — cross-group balance summary |
| `/groups` | `Groups.jsx` — list + create groups |
| `/groups/:id` | `GroupDetail.jsx` — members, expenses tab, balances tab |
| `/groups/:id/add-expense` | `AddExpense.jsx` — form with EQUAL/CUSTOM split |
| `/groups/:id/settle` | `SettleUp.jsx` — record a payment between two members |
