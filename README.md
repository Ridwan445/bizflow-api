# BizFlow — Frontend

The frontend for **BizFlow**, a business-management platform for small and growing
businesses: sales, products and stock, customers, expenses, invoices, staff and
reports in one place.

This repository is the **frontend only**. The backend (Node.js, Express,
TypeScript, MySQL, Sequelize, JWT) is developed separately and is not part of this
repo.

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

Other scripts:

```bash
npm run typecheck  # tsc --noEmit
npm run build      # typecheck + production build
npm run preview    # serve the production build on port 3000
```

## A workspace starts empty

There is no demo mode, no demo account and no preloaded sample data. A new
account lands in an empty workspace and every product, sale, customer, expense,
invoice and team member shown in the app was created by someone using it. Empty
screens explain what to do next instead of showing invented figures.

Until the Express API is connected, the data layer (`src/services/*`) is backed by
an in-browser store (`src/services/mockDb.ts`) that persists to `localStorage`
under the key `bizflow.workspace.v2`. It behaves like the API — same method names,
same shapes, same loading and error paths — so switching to the real backend does
not touch a single page. Clearing site data resets the workspace.

## Environment variables

Copy `.env.example` to `.env` and adjust:

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | Base URL of the Express API (default `http://localhost:5000/api`). |
| `VITE_USE_MOCK_API` | `true` (default) uses the in-browser store. `false` sends every request to `VITE_API_BASE_URL`. |
| `VITE_SUPER_ADMIN_EMAIL` | Email of the platform operator account that opens `/admin`. |
| `VITE_SUPER_ADMIN_PASSWORD` | Password for that account. Change it for any real deployment. |

## Roles and permissions

Every user holds a role **inside a business**, and a user can belong to several
businesses with a different role in each. Navigation, routes and actions are
filtered from one table in `src/utils/permissions.ts`:

| Role | Can do |
| --- | --- |
| **Owner** | Everything, including business settings and adding another business. |
| **Admin** | Day-to-day operations: sales, products, stock, customers, expenses, invoices, reports, staff. No business settings. |
| **Accountant** | Sales records, customers, expenses, invoices, reports. Read-only products and stock. |
| **Staff** | Sales, products, stock and customers. No expenses, invoices, reports or staff. |

The frontend hides what a role cannot use; the Express API remains the source of
truth and must enforce the same rules.

## Super admin (platform console)

`/admin` is a separate console for the BizFlow platform team, not a business
workspace. It is never linked from the public site or from a business dashboard,
and only an account with the platform role can open it. Anyone else who tries is
sent back to their dashboard.

It covers platform overview totals, every registered business (search, filter,
details, suspend/restore), every registered user (search, businesses, suspend/
restore), the platform activity log and platform settings.

Sign in with the account from `VITE_SUPER_ADMIN_EMAIL` /
`VITE_SUPER_ADMIN_PASSWORD`. There is no public super admin registration.

## Project structure

```
src/
  components/     UI primitives, layout, charts, admin and product widgets
  contexts/       Auth, Business (workspace + switcher) and Toast providers
  hooks/          useFetch (loading / error / retry), useDebouncedValue
  layouts/        Dashboard, Admin (console) and Auth shells
  pages/          One folder per feature: auth, products, inventory, sales,
                  customers, expenses, invoices, staff, reports, settings,
                  business, admin
  services/       api.ts (central client), one service per domain, mock store
  types/          Shared domain types mirroring the API responses
  utils/          Formatting and the role/permission table
```

## Connecting the Express API

1. Set `VITE_API_BASE_URL` to the API origin, e.g. `https://api.bizflow.app/api`.
2. Set `VITE_USE_MOCK_API=false`.
3. Sign in — `src/services/api.ts` attaches the JWT from `AuthContext` to every
   request as `Authorization: Bearer <token>` and raises `bizflow:unauthorized`
   on a 401, which signs the user out.

Every service already documents the endpoint it expects (for example
`GET /products`, `POST /sales`, `PATCH /invoices/:id/status`,
`GET /admin/overview`). Field shapes are in `src/types/index.ts`.

Two things are deliberately stubbed until the API exists: email delivery for
password resets, and password changes from account settings. Both call the
documented endpoints once `VITE_USE_MOCK_API=false`.

## Development notes

- Built with React 18, TypeScript, Vite, Tailwind CSS, React Router and Recharts.
- Charts are restrained and always secondary to the numbers.
- Every list has loading, error and empty states; destructive actions ask for
  confirmation.
- Layouts are responsive from small phones up; tables become cards under `md`.
