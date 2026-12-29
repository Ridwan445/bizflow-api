# BizFlow frontend — working notes

This repository holds the **BizFlow frontend only** (React + TypeScript + Vite + Tailwind CSS).
The Node.js/Express API described in the product brief is not part of this repository yet; the
frontend runs on local sample data with simulated authentication so it can be integrated with the
REST API later.

## Run locally (sandbox)

```sh
docker compose -f docker-compose.base44.yml up -d
```

- Web app: http://localhost:3000 (Vite dev server, live reload)
- `BASE44_PREVIEW_MODE=1` enables file-watch polling for bind-mounted sources (containers do not
  receive native file events reliably). With the flag unset, the default Vite watcher is used.
- Host allowlisting is handled by Vite's `__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS` environment
  variable, passed from Compose (`.${BASE44_SANDBOX_HOST_DOMAIN}`), so no source config override is
  needed for the preview host.

## Checks

```sh
docker compose -f docker-compose.base44.yml exec -T web npx tsc --noEmit
docker compose -f docker-compose.base44.yml exec -T web npm run build
```

## Things worth knowing

- **Mock data** lives in `src/data/` (`products.ts`, `sales.ts`, `movements.ts`, `team.ts`,
  `analytics.ts`) and is seeded into the in-memory store in `src/store/AppData.tsx`. Reloading the
  page resets it — no database or backend is involved.
- **Authentication** is simulated in `src/lib/auth.tsx`. Sessions are stored in `localStorage`
  ("Remember me") or `sessionStorage`, and registration stores a demo account in `localStorage`.
  Demo credentials: `adaeze@bizflow.ng` / `demo1234` (or use the "Use demo" button on the login page).
- **Currency** is NGN (`₦`), formatted with `Intl.NumberFormat('en-NG')` in `src/lib/format.ts`.
- All business figures, chart series and activity feeds are sample data. The UI states this
  explicitly; do not describe them as live.
- Routes are defined in `src/App.tsx`; navigation metadata and page titles are in
  `src/config/navigation.ts`.
- Tailwind theme tokens (brand blue `#465BFA`, teal `#10A6A6`, canvas `#F5F7FB`) are in
  `tailwind.config.js`.
- There is no brand logo file supplied in the repo; `src/components/brand/Logo.tsx` contains the
  inline SVG BizFlow mark used across the app.
