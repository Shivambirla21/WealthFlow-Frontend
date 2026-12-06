# Decisions (locked for Phase 1)

Do not change a decision silently. To change one, add a new entry below with the date, the reason, and what it replaces.

Format: **Decision**, **Why**, **Consequence**.

---

## D1: Local-first data behind an API-shaped layer

- **Decision:** In Phase 1 all data is stored in the browser and accessed only through `src/api/*` functions (`list`, `get`, `create`, `update`, `remove`) that return Promises, as a real API would.
- **Why:** The backend is not ready. This lets the whole UI be built and tested now.
- **Consequence:** When the backend arrives, only the bodies of `src/api/*` change. Components and hooks do not.

## D2: Money is integer paise; dates are ISO strings

- **Decision:** Amounts are stored and calculated as integer paise (₹1 = 100). Dates are `YYYY-MM-DD` (timestamps are full ISO). "Today" comes from `src/utils/clock.js`.
- **Why:** Floating-point errors in money are unacceptable. A single clock makes tests deterministic and removes hardcoded dates.
- **Consequence:** Only `formatMoney` converts to rupees for display. `MoneyInput` accepts rupees and returns paise.

## D3: Tailwind with design tokens, shared `ui/` primitives

- **Decision:** Style with Tailwind utilities mapped to CSS-variable tokens (`theme.css`). Shared parts live in `src/components/ui/`. No inline `<style>` blocks, no hardcoded hex colours outside `theme.css`.
- **Why:** The current inline styles use generic class names that can collide and duplicate code. Tokens keep dark and light themes consistent.
- **Consequence:** Legacy alias variables (`--s`, `--t`, `--p`, ...) are removed in task 6.20.

## D4: Phase 1 scope

- **Decision:** Manual entry only: transactions, accounts, assets, liabilities, investments, budgets, goals, recurring, reports, insights, notifications, Speedometer, Wealth Chart, onboarding, settings, export and import.
- **Why:** This is the minimum useful product that works without a backend.
- **Consequence:** UPI, bank sync, live market data, circles, what-if and Family Vault are Phase 2. Park new ideas in `docs/PHASE2.md`.

## D5: TanStack Query for data access

- **Decision:** Components get data through hooks in `src/hooks/queries/` built on TanStack Query, with optimistic updates.
- **Why:** Caching, loading and error states, and invalidation are solved once. The same hooks work with the future HTTP client.

## D6: zod for validation

- **Decision:** All entities have zod schemas in `src/domain/schemas/`. The data layer validates on write and when importing.
- **Why:** Prevents corrupt data, makes imports safe, and doubles as the API contract.

## D7: Vitest and React Testing Library, Playwright for smoke tests

- **Decision:** Unit and component tests use Vitest and RTL. A small Playwright suite covers key flows.
- **Why:** Same toolchain as Vite; fast; works in CI.
- **Consequence:** Coverage thresholds are enforced in task 8.1.

## D8: Pure domain layer

- **Decision:** Calculations live in `src/domain/` as pure functions with no React, storage or `Date.now()`.
- **Why:** Easy to test and reuse; the backend can later mirror the same rules.

## D9: Auth is a mock local profile in Phase 1

- **Decision:** `VITE_AUTH_MODE=mock` uses a local profile. `api` mode is kept for the backend handoff.
- **Why:** Real authentication needs the backend.
- **Consequence:** The Google sign-in button is hidden unless `AUTH_MODE=api`. The token moves to an httpOnly cookie when the backend exists.

## D10: Charts with Recharts plus custom SVG

- **Decision:** Keep Recharts for standard charts; custom SVG for the Gauge and the candlestick chart. All charts get colours from tokens.
- **Why:** Already installed; custom SVG gives full control for the signature screens.

## D11: Currency and format

- **Decision:** Default currency INR (₹) with Indian digit grouping. Users can switch to USD, EUR, GBP and to international grouping in Settings.
- **Why:** The first audience is India; the system must stay globally usable.

## D12: Net worth history comes from daily snapshots

- **Decision:** One snapshot per day (assets, liabilities, net worth) is stored locally and powers Net Worth, Speedometer and Wealth Chart history.
- **Why:** Without a backend there is no historical data otherwise.
- **Consequence:** Charts show a clear empty state until there are enough snapshots (or sample data is loaded).

## D13: Estimates are always labelled

- **Decision:** Anything based on assumed growth (property, vehicles, speed, freedom clock) shows an "Estimate" badge.
- **Why:** Honesty builds trust; avoids false precision.

## D14: Theme is its own provider

- **Decision:** Theme (light, dark, system) lives in `ThemeProvider`, applied before first paint by a script in `index.html`. It is not part of `AuthContext`.
- **Why:** Fixes the flash of wrong theme and the broken toggles.

## D15: Folder and naming conventions

- **Decision:** Plural kebab-case folders, PascalCase component files, thin pages, `@/` alias, Conventional Commits with the task id.
- **Why:** Consistency across humans and agents.
