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

Brand tokens (colour, type, radii) live in `tailwind.config.js` and the logo placeholder lives in `src/components/brand/Logo.tsx`. The mark in that file is a temporary placeholder until the approved HUBER logo artwork is supplied.
