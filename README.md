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

## Design system

The interface follows the logo: black wordmark, teal mark. Tokens live in
`tailwind.config.js` and `src/index.css`; pages compose the primitives in
`src/components/ui` instead of styling themselves.

- **Colour** — `brand` is the logo teal (`#0ca8a7`), used for primary actions,
  the active navigation item and meaningful statuses only. `ink` is a warm
  neutral grey for text, borders and surfaces; `canvas` (`#f7f7f5`) is the page
  background. Statuses use the semantic `emerald` / `amber` / `rose` / `sky`
  tones.
- **Surfaces** — one panel style: `rounded-lg border border-line bg-white`, no
  drop shadows. Hierarchy comes from spacing, type and hairline dividers.
- **Type** — Inter with a compact scale (`text-sm` 13px body, `text-2xl` page
  titles, `text-2xs` labels). Figures use tabular numerals (`.tnum`).
- **Controls** — `h-9` inputs and buttons, `rounded-md`, one focus ring.
- **Icons** — Lucide only, 16px in navigation and 14px inline, stroke `1.75`.
- **Navigation** — one grouped list (`src/components/layout/navItems.tsx`)
  filtered by the active membership's role and permissions; the role decides
  which groups and labels appear.

## Environment variables

Copy `.env.example` to `.env` and adjust:

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | Base URL of the Express API (default `http://localhost:5000/api/v1`). |
| `VITE_USE_MOCK_API` | `true` (default) uses the in-browser store. `false` sends every request to `VITE_API_BASE_URL`. |
| `VITE_SUPER_ADMIN_EMAIL` | Email of the platform operator account that opens `/admin`. |
| `VITE_SUPER_ADMIN_PASSWORD` | Password for that account. Change it for any real deployment. |

## One login, role-based workspaces

Everyone signs in at `/login` with an email address and a password. Nobody picks a
role on that form: the role comes from the business membership the backend
returns, so the same screen works for an owner, an administrator, an accountant
and a staff member.

A user can belong to several businesses with a different role in each. The
sidebar business switcher changes the active membership, and the dashboard,
navigation, permissions and records all follow the newly selected business. With
a single membership the switcher simply shows that business.

| Role | Dashboard | Navigation |
| --- | --- | --- |
| **Owner** | Full operational overview | Overview, Sales, Products, Inventory, Customers, Expenses, Invoices, Reports, Staff management, Business settings |
| **Admin** | Full operational overview | Operations only — financial reports and business settings are not granted by default |
| **Accountant** | Finance workspace (revenue, expenses, profit, receivables) | Overview, Sales records, Expenses, Invoices, Payments, Customer balances, Financial reports |
| **Staff** | Simple counter view (today's sales, stock warnings) | My dashboard, Sales / POS, Products, Inventory, Customers, My profile |

Role defaults live in `src/utils/permissions.ts`. An owner can tailor one
person's access when inviting them (or later, from the team member's page), so a
staff member no longer has to get exactly the same access as every other staff
member. A membership with its own permission list uses it; otherwise the role
defaults apply.

The frontend hides what a role cannot use and blocks restricted routes with the
same table. The Express API remains the source of truth and must enforce the same
rules — hiding a button is never the only protection.

## Authentication and invitations

Sign-up creates a business and an owner membership. There is no role selector and
no way to register into a privileged role.

Staff are invited by an owner or administrator from **Staff management → Invite
staff**: full name, email, business role and a permission checklist. The
invitation stays `INVITED` until the person opens the link (`/join/:token`),
creates an account (or connects an existing one with the same email and password)
and lands in the business with exactly the role and permissions they were given.

Until the Express API is connected, no email is sent: the invite screen shows the
link to share and the pending invitations list keeps a copy button for it.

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
  pages/          One folder per feature: dashboard (one page per role),
                  auth, products, inventory, sales, customers, expenses,
                  invoices, payments, staff, reports, settings, business, admin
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

Every service already documents the endpoint it expects. Authentication and
business context use:

| Method | Endpoint | Used by |
| --- | --- | --- |
| `POST` | `/login` | `authService.login` — returns `{ token, user }` |
| `POST` | `/register` | `authService.register` — creates the account and first business |
| `GET` | `/auth/me` | `authService.me` — re-read on every page load; a 401 signs out |
| `GET` | `/businesses/my-businesses` | `businessService.list` — each business with the user's role (and optional `permissions`) in it |
| `GET` | `/businesses/:businessId` | `businessService.get` |
| `GET` | `/invitations/:token` | `authService.getInvitation` |
| `POST` | `/invitations/accept` | `authService.acceptInvitation` — creates or connects the account, adds the membership |

The rest of the domains follow the same pattern (for example `GET /products`,
`POST /sales`, `PATCH /invoices/:id/status`, `GET /payments`, `GET /admin/overview`).
Field shapes are in `src/types/index.ts`; the role the UI reads is the one the API
returns for the active business, never a value chosen in the browser.

Two things are deliberately stubbed until the API exists: email delivery for
password resets, and password changes from account settings. Both call the
documented endpoints once `VITE_USE_MOCK_API=false`.

## Development notes

- Built with React 18, TypeScript, Vite, Tailwind CSS, React Router and Recharts.
- Charts are restrained and always secondary to the numbers.
- Every list has loading, error and empty states; destructive actions ask for
  confirmation.
- Layouts are responsive from small phones up; tables become cards under `md`.
