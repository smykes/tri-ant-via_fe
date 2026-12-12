# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm start`: Vite dev server on port 3000 (opens the browser)
- `npm run build`: type-check with `tsc`, then `vite build` into `dist/` (Netlify publishes `dist/`)
- `npx tsc --noEmit -p .`: type-check only
- `npm test`: Vitest in `--mode test`, so it loads `.env.test`
- `npx vitest run --mode test src/Pages/Day/Day.spec.tsx`: run a single test file (add `-t "<name>"` to run one test)
- `npm run test:coverage`: coverage with v8

There is no lint script. Formatting follows `.prettierrc`: single quotes, semicolons, es5 trailing commas, width 80.

## Architecture

A React 19 + TypeScript SPA built with Vite. It is the frontend for a trivia-results tracker (winners by day and month, a leaderboard, user search). It talks to a separate backend.

- **Build tooling**: Vite (`vite.config.mts`) bundles the app and also configures Vitest. `tsc` only type-checks (`noEmit`). `tsconfig.json` uses `"moduleResolution": "bundler"` with `"module": "esnext"`, because Vite resolves modules rather than Node. Don't switch to `"node"` (deprecated, removed in TypeScript 7) or to `node16`/`nodenext` (those require `.js` extensions on relative imports). Under `bundler`, TypeScript respects each package's `exports` map, so deep imports into a package's internals may not type-check. Only `VITE_`-prefixed env vars reach client code through `import.meta.env`.
- **Routing** is all in `src/index.tsx`, with react-router v8 in declarative mode (`BrowserRouter`/`Routes`). Import everything from `react-router`: the `react-router-dom` package no longer exists in v8. Node 22.22+ is required (it's pinned in `netlify.toml`). Every page renders inside `Templates/Home.tsx` (the `ResponsiveHeader` plus an `<Outlet />`). Pages live in `src/Pages/<Name>/<Name>.tsx`, and URL params carry the data (`day/:month/:day/:year`, `month/:month/:year`, `winner/:winner`).
- **Backend calls** are plain `fetch` calls inside each page component. There is no API layer or data-fetching library. The base URL is `Endpoint.BACKEND_API` from `src/constants.ts` (`VITE_APP_BACKEND_API`, which ends with a trailing slash, so paths are written as `` `${Endpoint.BACKEND_API}trivia/...` ``). Values per environment are in `.env`, `.env.test` and `.env.production`.
- **Auth**: `Login` stores the backend's token in `sessionStorage` under the key `token`. `Components/ProtectedRoute` guards `/entry` by checking that key, and `Entry` sends it in the `x-auth-token` header when it POSTs to `trivia`.
- **Entry form** (`Pages/Entry/Entry.tsx`) uses Formik with a yup schema and MUI `Autocomplete`/date pickers. Winner user names are normalized to start with `@` before they are submitted.
- **UI**: MUI v9 (`@mui/material`, `@mui/x-date-pickers`) with Emotion, plus some Sass/CSS. `src/countries.json` holds the country and flag data for the entry form.
- **Shared types** are in `src/Interfaces/Interfaces.ts`. Date helpers (with specs) are in `src/Helpers/Functions/dateFunctions.ts`. There are two constants files: `src/constants.ts` (the endpoint) and `src/Constants/constants.ts` (month names and the zero-padded month map).

## Testing

- Vitest with jsdom and globals. `src/test/setup.ts` installs `cross-fetch` as the global `fetch` and starts an MSW server.
- MSW handlers are in `src/test/mocks/handlers.ts`, with fixtures in `mockData.ts`. When a test needs another backend endpoint, add a handler there.
- Import `render`/`screen` from `src/utils/test-utils.tsx`. Wrap components that use route params in `MemoryRouter` + `Routes` (see `Day.spec.tsx`).
- Test files use `*.spec.tsx` next to the component. `Winner.specd.tsx` doesn't match that pattern, so it does not run.
