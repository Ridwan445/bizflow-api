# HUBER

HUBER is a mobility and auto-care product: passengers book rides, captains earn on the road, AutoCare keeps vehicles healthy, and admins run the marketplace.

This repository holds the HUBER web app — a React + TypeScript + Vite + Tailwind prototype with mock data.

## Run

```sh
npm install
npm run dev
```

The app is served on port 3000.

When `BASE44_PREVIEW_MODE=1`, `vite.config.ts` also allows the platform-provided preview hosts
(`__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS`). With the flag unset, Vite keeps its default host
protection.

## Structure

- `/` — public landing page
- `/passenger` — passenger dashboard and trip history
- `/captain` — captain dashboard and earnings
- `/autocare` — AutoCare workshop queue and job board
- `/admin` — platform operations

## Brand

The approved HUBER artwork lives in `src/assets/brand/` (`mark-*` for the symbol, `lockup-*` for
symbol + wordmark; `forest` for light surfaces, `lime` for dark ones) and is rendered by
`src/components/brand/Logo.tsx`. Do not redraw or restyle it.

Colour tokens live in `tailwind.config.js`. The only brand colours are HUBER lime `#CBFD3D` and
HUBER forest `#0A342A`; `brand-*` maps lime washes (50–500) to forest (600–900) so tinted surfaces
use lime and text/solid fills use forest. `lime-*` and `forest-*` are available directly.
