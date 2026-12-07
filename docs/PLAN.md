# WealthFlow Frontend: Phase 1 Execution Plan

> **Goal:** a Phase 1 (basic) version of WealthFlow that is about 80% production-ready on the frontend only, working fully without a backend. When it is done, the backend work starts and only the bodies of `src/api/*` change.
>
> **How to use this file:** work top to bottom. One task = one branch (or one commit group) = one pull request. Tick the box only after every "Done when" line is true and CI is green. Never skip ahead, because later steps depend on earlier ones.

**NEXT TASK: 6.6 — Budgets page (per category+month, copy last month, over-budget highlight, vs-actual + trend charts, month selector).

Legend: `[x]` done, `[ ]` to do, `[~]` partly done. IDs like `3.4` are used in branch names and commit messages (`feat(3.4): add transactions api`).

---

## 0. Phase 1 scope

### In scope (Phase 1)

- Manual income, expense and transfer entry, with edit, delete and split.
- Accounts (manual), categories, recurring payments.
- Assets, liabilities and investments entered by the user.
- Net worth and cash-flow calculations from that data.
- Budgets, goals (with contributions), reports (print to PDF, CSV export) and financial charts.
- Insights and notifications derived from user-entered data.
- Wealth Speedometer and Wealth Chart, computed from entered data and daily snapshots only, always labelled as estimates.
- Onboarding, settings, appearance (dark, light, system), currency and number format, export, import and reset.
- Responsive layouts (390, 768, 1024, 1280, 1440px), accessibility, tests, CI and deployment.

### Out of scope (Phase 2 and later)

- Backend, real authentication, multi-device sync.
- UPI, bank, Account Aggregator or SMS integrations.
- Simulated live market ticks or real-time prices.
- Circles and leaderboards, the what-if simulator, the Family Vault, Speed Boosters.
- Push notifications, email.

### Locked decisions

See `docs/DECISIONS.md`. Do not change them without writing a new decision there first.

---

## 1. Current state (snapshot)

Already good: token-based theme (`src/styles/theme.css`), Tailwind mapped to tokens, feature component folders, a shared header and sidebar, pages for nearly every design, Prettier config, `jsx-a11y` plugin, `.env.example`, `.nvmrc`.

Known problems this plan fixes:

- Theme toggle bypasses state on Dashboard and Recurring (not persisted).
- `AuthContext` falls back to a developer's name for new users.
- `TransactionModal` has demo defaults, discards the form data, never resets, and uses `defaultProps` (ignored in React 19).
- Sidebar is not responsive; no mobile navigation.
- `vite.config.js` reads `../server/.env` and defines two backend env names; `vercel.json` rewrites everything to `index.html`, so production API calls fail.
- Auth token is kept in `localStorage` and passes through the URL.
- Inline `<style>` blocks with generic class names in every page and component; hardcoded hex colours; duplicated formatters and toasts.
- Hardcoded date (Oct 3, 2026), hardcoded "Good morning", magic numbers in Speedometer.
- No shared UI primitives, no tests, no CI, no data layer, no loading, empty or error states.
- Missing screens: Accounts, Notifications, Onboarding, Help.

---

## 2. Definitions of Done

### 2.1 Task DoD (every task)

- [ ] Only the files needed for the task changed; no unrelated refactors.
- [ ] `npm run lint`, `npm run format:check`, `npm test` and `npm run build` all pass.
- [ ] New logic has tests (domain code: tests first).
- [ ] No new inline `<style>` blocks, hardcoded hex colours, or `defaultProps`.
- [ ] Works in dark and light themes.
- [ ] PR description filled using the template; checkbox ticked in this file.

### 2.2 Page DoD (every page in Step 6)

- [ ] Reads and writes real data through the data layer (no seed arrays inside the page file).
- [ ] Add, edit and delete where relevant, with `ConfirmDialog` for destructive actions and an Undo toast where possible.
- [ ] Forms validate inline with clear messages; amounts are positive integers in paise.
- [ ] **Empty**, **loading** (skeleton) and **error** (retry) states exist.
- [ ] Mobile (390px) and tablet (768px) layouts work; tables become cards on mobile.
- [ ] Keyboard-only use works; visible focus; modals trap focus and close on Esc.
- [ ] Charts have a text summary (`aria-label`) and a "view as table" option.
- [ ] Status never relies on colour alone (use ▲ ▼ ✓ icons or text).
- [ ] `document.title` is set; page uses `PageContainer` and `PageHeader`.
- [ ] No inline `<style>`, no hex colours, no `console.log`.
- [ ] Basic component tests for the main interaction.

---

## 3. Steps

Estimated effort for one developer working with an AI agent: about 5 weeks.

### Step 0: Project prep (about 0.5 day)

- [x] **0.1** Prettier installed with `.prettierrc.json`, `.prettierignore`, scripts `format` and `format:check`.
- [x] **0.2** `eslint-plugin-jsx-a11y` installed (verify it is enabled in `eslint.config.js`, task 0.8).
- [x] **0.3** `.env.example` and `.nvmrc` (Node 22.16.0) exist.
- [x] **0.4** Run `npm run format` once and commit it alone as `style: format codebase`. After merge, make `format:check` blocking in CI (remove `continue-on-error` in `.github/workflows/ci.yml`).
- [x] **0.5** Add the `@` import alias.
  - `vite.config.js`: `resolve.alias: { '@': path.resolve(rootDir, 'src') }`.
  - Add `jsconfig.json` with `paths: { "@/*": ["src/*"] }`.
  - New code must use `@/...` imports; migrate old imports only when you touch a file.
- [x] **0.6** Rename folders to plural kebab-case with `git mv`, then fix imports.
  - `components/transaction` → `components/transactions`
  - `components/cashflow` → `components/cash-flow`
  - `components/networth` → `components/net-worth`
  - keep `wealth-chart`, `speedometer`, `budgets`, `goals`, etc.
- [x] **0.7** Remove dead code: `TransactionsHeader.jsx` if unused, `.dashboard-container` rules, `.header-center` rules, `.muted` in Speedometer, unused imports and variables, `ICON_GUIDE.md` moved to `docs/`.
- [x] **0.8** Make ESLint pass clean.
  - Confirm `jsx-a11y/recommended` is in `eslint.config.js`.
  - Fix unused variables (for example `toggleTheme` in Dashboard and Recurring).
  - Fix `react-refresh/only-export-components` (move `useAuth` to `hooks/` later in 1.1).
  - Triage every jsx-a11y warning: fix it or add a one-line justified disable.

**Done when:** `lint`, `format:check` and `build` are green on `main`.

---

### Step 1: Bug fixes (about 1 day)

Each task is its own commit. Add a test where it is practical.

- [x] **1.1 ThemeProvider.**
  - Create `src/context/ThemeContext.jsx` (`ThemeProvider`) and `src/hooks/useTheme.js` returning `{ theme, resolvedTheme, setTheme, toggleTheme }`. Values: `light`, `dark`, `system`.
  - Keep storage key `wf-dashboard-theme`.
  - Remove theme code from `AuthContext`.
  - Delete every local `handleThemeToggle` and direct `document.documentElement.dataset.theme` write (search the repo for `dataset.theme` and `handleThemeToggle`).
  - Add a tiny blocking script in `index.html` `<head>` that sets `data-theme` from storage before first paint (no flash).
  - Replace the "◐ Theme" text button with an `IconButton` having `aria-label` and `aria-pressed`.
  - **Done when:** toggling on any page persists after reload, there is no flash, "system" follows the OS.
- [x] **1.2 Remove the developer-name fallback.**
  - In `AuthContext`, `userName` falls back to `'there'` (never a real name).
  - Initials fall back to `?`. Greeting uses first name or "there".
  - **Done when:** a user with no name sees "Good morning, there".
- [x] **1.3 Fix `TransactionModal`.**
  - Empty initial state (amount empty, merchant empty, today's date from `clock.js`).
  - Reset state whenever the modal opens or closes.
  - `onSave` receives `{ type, amountPaise, categoryId, merchant, dateISO, accountId, toAccountId, notes, recurring }`.
  - Validate: amount > 0, category required for income and expense, account required, "to account" required for transfer and different from "from".
  - `type="date"` input; one large amount input (remove the duplicate display plus input).
  - Replace `defaultProps` with default parameters.
  - Use `<label htmlFor>`, `<button type="button">` everywhere, a real close `<button aria-label="Close">`, tabs with `role="tablist"` and radios or `role="radio"` for categories.
  - **Done when:** typing values and saving passes exactly those values up; reopening shows an empty form.
- [x] **1.4 Audit all other modals and forms** (Recurring, Asset, Liability, Goal, Investment, Report, Settings, Login).
  - Same checklist as 1.3 for each. Record findings in the PR description.
  - These get replaced by the `Modal` and `Field` primitives in Step 2 and 6, so only fix blockers now (data discarded, demo defaults, `defaultProps`).
- [x] **1.5 Dates and greeting.**
  - Create `src/utils/clock.js`: `now()`, `today()`, `setClockForTests()`.
  - Replace every `new Date(2026, 9, 3)` and fixed "Oct 2026" label.
  - `getGreeting(hour)`: morning (5–11), afternoon (12–16), evening (17–21), night otherwise.
  - Compute "days until due" at render time, not at module load.
- [x] **1.6 Environment and deployment config.**
  - `vite.config.js`: remove `loadEnv(.../server)` and the `define` block. Keep a dev-only proxy using `process.env.DEV_PROXY_TARGET` (default `http://localhost:5000`).
  - Create `src/config/env.js` exporting `API_BASE_URL` (`VITE_API_BASE_URL`, default `''`) and `AUTH_MODE` (`VITE_AUTH_MODE`: `mock` or `api`, default `mock`).
  - `src/api/auth.js` uses only `env.js`. Remove `VITE_BACKEND_URL` and `VITE_API_BASE`.
  - Update `.env.example` with all variables and comments.
  - `vercel.json`: replace legacy `builds` and `routes` with `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }` plus security headers (see 7.7). Set Framework Preset to Vite in the Vercel dashboard.
  - **Done when:** `npm run build` works from a clean clone with no `../server` folder and no localhost URLs in `dist/`.
- [x] **1.7 Meta and titles.**
  - `index.html`: `<title>WealthFlow</title>`, meta description, `theme-color` for both schemes.
  - Add `src/hooks/useDocumentTitle.js`; every page calls `useDocumentTitle('Budgets')` giving "Budgets · WealthFlow".
- [x] **1.8 Error model.**
  - Add `ApiError` (`status`, `code`, `message`, `details`) in `src/api/errors.js`.
  - `request()` in `auth.js` keeps status codes; separate "network", "unauthorized", "validation" and "server" cases.
  - Stop showing every failure as "Unable to reach the server".
  - Storing the token stays as is for now (see 7.7 for the backend handoff).

**Done when:** no known bug from Section 1 remains, and CI is green.

---

### Step 2: Foundation (about 2 to 3 days)

- [x] **2.0 Test tooling.**
  - Add `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `@vitest/coverage-v8`.
  - Scripts: `test` (`vitest run`), `test:watch`, `test:coverage`.
  - `vitest.config.js` (jsdom, setup file, coverage thresholds applied later in Step 8). Move the existing `networkError.test.js` to run under it.
- [x] **2.1 Utilities** in `src/utils/` with unit tests.
  - `money.js`: `toPaise(rupees)`, `fromPaise(paise)`, `formatMoney(paise, { currency, grouping, signed, compact })`, Indian vs international grouping, never floating-point math on money.
  - `percent.js`: `formatPercent`, `safeDivide`, `clamp`.
  - `date.js`: ISO helpers (`toISODate`, `parseISODate`, `addDays`, `addMonths`, `startOfMonth`, `endOfMonth`, `daysBetween`, `isSameMonth`, `formatDate`).
  - `id.js`: `newId()` using `crypto.randomUUID()`.
- [x] **2.2 Providers** in `src/context/` with hooks in `src/hooks/`.
  - `ToastProvider` and `useToast()`: `toast({ message, type, action: { label, onClick }, duration })`; stack, auto-dismiss, pause on hover, `aria-live="polite"`, Undo support.
  - `SettingsProvider` and `useSettings()`: currency (`INR` default), number grouping (`indian` or `international`), week start, financial year start; persists through the data layer (Step 3).
  - Remove the `currency` prop from pages and components; use `useSettings()` and `formatMoney`.
- [x] **2.3 Base CSS and tokens.**
  - Create `src/styles/base.css` imported from `index.css`: visible `:focus-visible` ring (`--focus-ring`), `prefers-reduced-motion` rules, `.sr-only`, scrollbar and selection styles.
  - Add tokens to `theme.css`: z-index scale (`--z-header: 30; --z-drawer: 40; --z-modal: 50; --z-toast: 60`), `--focus-ring`, status text colours that pass 4.5:1 on both themes (`--color-success-text`, `--color-warning-text`, `--color-danger-text`, `--color-primary-text`), chart palette tokens.
  - Fix light theme contrast for `#8B85FF` and `#A5A0FF` text and for pale green and amber text.
  - Map new tokens in `tailwind.config.js`.
- [x] **2.4 UI primitives** in `src/components/ui/`, one file each, Tailwind plus tokens, no inline `<style>`, each with a short usage comment and a unit test of its main behaviour.
  - `Button` (variants: primary, secondary, ghost, danger; sizes; loading), `IconButton` (requires `aria-label`), `Card`, `Badge`, `Chip`, `Tabs` (roving tabindex, arrow keys), `Switch` (`role="switch"`, `aria-checked`), `Field` (label, hint, error, `htmlFor`), `Input`, `MoneyInput` (rupees in, paise out), `Select`, `DateInput`, `Textarea`, `Checkbox`, `RadioGroup`.
  - `Modal` (portal, `role="dialog"`, `aria-modal`, `aria-labelledby`, focus trap, Esc, outside click, return focus), `Drawer`, `ConfirmDialog` (typed confirmation option), `Popover`/`Menu` (keyboard navigable), `Tooltip`.
  - `ProgressBar` (with `role="progressbar"` and value text), `Table` (sortable headers with `aria-sort`), `Pagination`, `EmptyState`, `ErrorState` (retry), `Skeleton`, `Spinner`, `StatCard`, `MoneyText` (colour plus ▲/▼ and sign), `Kbd`.
- [x] **2.5 Chart primitives** in `src/components/ui/charts/`.
  - `ChartCard` (title, description, range tabs slot, loading, empty, error, "view as table" toggle).
  - `useChartColors()` reading CSS variables so charts follow the theme.
  - `ChartTooltip`, `Legend`, `Gauge` (SVG with `role="img"` and summary label), `Sparkline`, `DonutChart`, `CandleChart` (for the Wealth Chart).
  - Charts must be responsive (resize observer) and readable at 390px.
- [x] **2.6 Styling policy.**
  - New and touched components use Tailwind utilities with token classes (`bg-surface`, `text-content-muted`, `border-line`). Add `clsx` for conditional classes.
  - Shared global CSS only in `styles/`. Page-specific CSS is not allowed except for chart internals.
- [x] **2.7 Dev showcase.** Route `/dev/ui` (only when `import.meta.env.DEV`) rendering every primitive in all states, with a theme toggle.

**Done when:** `/dev/ui` looks right in dark and light, and primitives have tests.

---

### Step 3: Data layer (about 3 days)

Everything is local-first behind functions shaped like the future API. See `docs/DECISIONS.md` D1 to D6.

- [x] **3.1 Dependencies:** `zod`, `@tanstack/react-query`. Wrap the app in `QueryClientProvider`.
- [x] **3.2 Schemas** in `src/domain/schemas/` (zod). Money fields are integer paise; dates are ISO `YYYY-MM-DD` or full ISO timestamps.
  - `Account { id, name, institution, type: bank|cash|credit-card|investment|loan|wallet, openingBalance, currency, archived, createdAt }`
  - `Category { id, name, icon, color, kind: income|expense, archived }`
  - `Transaction { id, type: income|expense|transfer, amount (>0), date, accountId, toAccountId?, categoryId?, merchant, notes, recurringId?, createdAt }`
  - `Budget { id, month: 'YYYY-MM', categoryId, limit }` and optional `defaultMonthlyBudget` in settings
  - `Goal { id, name, icon, targetAmount, targetDate, monthlyContribution, createdAt }` and `Contribution { id, goalId, amount, date, note }`
  - `Asset { id, name, category: cash|bank|investment|property|vehicle|other, currentValue, purchaseValue, purchaseDate, valuations: [{ date, value }], notes }`
  - `Liability { id, name, kind: credit-card|personal|home|vehicle|other, originalAmount, balance, interestRate, minPayment, dueDay, creditLimit?, startDate }`
  - `Holding { id, name, assetClass: equity|mutual-fund|debt|gold|real-estate|crypto|cash, quantity, avgPrice, currentPrice, priceUpdatedAt }`
  - `Recurring { id, name, categoryId, amount, billing: monthly|yearly|weekly, nextDueDate, accountId, variable, active, history }`
  - `Settings { currency, grouping, weekStart, fyStart, theme, density, hideBalances, onboardingDone }`
  - `Snapshot { date, assets, liabilities, netWorth }`
  - `NotificationState { id, read, dismissed }` and `InsightState { id, dismissed }`
- [x] **3.3 Storage and client.**
  - `src/api/storage.js`: namespaced keys (`wf:v1:*`), JSON read and write, schema `version` with a `migrations` map, try/catch for quota and parse errors that emit a `storage-error` event (UI shows a banner in 7.8).
  - `src/api/client.js`: `localClient` with `list/get/create/update/remove` returning Promises, validating with zod, optional dev latency. Same interface the future HTTP client will use.
- [x] **3.4 Resource modules** in `src/api/`: `accounts.js`, `categories.js`, `transactions.js`, `budgets.js`, `goals.js` (with contributions), `assets.js`, `liabilities.js`, `holdings.js`, `recurring.js`, `settings.js`, `snapshots.js`, `notifications.js`. No component imports `localStorage` directly.
- [x] **3.5 Query hooks** in `src/hooks/queries/` (`useTransactions`, `useCreateTransaction`, and so on) with a central `queryKeys.js`. Use optimistic updates for create, update and delete; invalidate dependent queries (a transaction changes account balances, net worth, budgets, insights).
- [x] **3.6 Derived rules.** Account balance is `openingBalance + Σ transactions` and is never stored. Transfers move money between accounts and are excluded from income and expense totals. Deleting an account is "archive" if it has transactions.
- [x] **3.7 Snapshots.** `ensureSnapshot()` runs on app start and (debounced) after data changes; one snapshot per day, the last write wins. Net worth history for charts is built from these.
- [x] **3.8 Sample data.** `src/data/sample/` with realistic Indian data whose dates are relative to `today()` (never fixed). `loadSampleData()` is available from Onboarding and Settings only. No demo values anywhere else.
- [x] **3.9 Backup and reset.** `exportAll()` returns a versioned JSON, `importAll(file)` validates with zod and offers Replace or Merge, `resetAll()` needs typed confirmation. Settings gets the UI in 6.1.

**Done when:** data survives reload; export then import reproduces the exact data; every api function has a test.

---

### Step 4: Domain calculations (about 2 days)

Pure functions in `src/domain/`, no React, no storage. Write tests first. Target 90% or more coverage for this folder. Required edge cases: empty data, zero, negative values, yearly billing, month boundaries, leap years, very large amounts.

- [x] **4.1 `netWorth.js`:** totals for assets and liabilities, net worth, change over a period, history from snapshots.
- [x] **4.2 `cashFlow.js`:** income, expenses, net, savings rate by period; by category; monthly series; transfers excluded.
- [x] **4.3 `budgets.js`:** spent per category and month, remaining, percent, status (`ok` below 80%, `near` 80 to 100, `over` above 100), overall summary.
- [x] **4.4 `goals.js`:** progress, remaining, projected completion date from the monthly contribution, status (`ahead`, `on-track`, `behind`), amount needed per month to hit the date.
- [x] **4.5 `liabilities.js`:** monthly interest = `balance × rate / 12`, amortization schedule, payoff date, total interest, extra-payment projection (highest rate first), debt-free date, credit-card utilization.
- [x] **4.6 `investments.js`:** value, invested, gain, return %, allocation by asset class, per-holding gain.
- [x] **4.7 `recurring.js`:** monthly equivalent (yearly ÷ 12, weekly × 52 ÷ 12), next due date, status (`upcoming`, `paid`, `overdue`), due within N days, calendar mapping.
- [x] **4.8 `velocity.js`:** wealth speed per minute, hour, day, month and year = income − expenses − loan interest + estimated asset growth. Asset growth comes from valuation history (last 90 days, annualised) and is marked `estimate`. Also the freedom clock (months to a chosen target).
- [x] **4.9 `insights.js`:** a rules engine returning `{ id, section, severity, title, explanation, metric, why, action: { label, to } }`. Rules: category up vs last month, budget over, budget near, subscription total, idle cash, goal ahead or behind, payment due soon, overdue payment, best cash-flow month, investment concentration. Each rule is a small function with tests.
- [x] **4.10 `health.js`:** score 0 to 100 from six weighted dimensions (savings, spending, debt, emergency fund, investments, goals). Document the weights in the file header.
- [x] **4.11 `notifications.js`:** derive the feed (budget warnings, due payments, goal milestones, large transactions above a settings threshold, unusual spending, system) with stable ids so read state can be saved.

**Done when:** coverage of `src/domain` is 90% or more and all tests pass.

---

### Step 5: App shell (about 3 days)

- [x] **5.1 Layout components** in `src/components/layout/`: `AppShell`, `PageContainer` (the shared padding and max width), `PageHeader` (replaces `GlobalHeader` page usage), real `<header>`, `<nav aria-label="Main">`, `<main id="main">`, and a "Skip to content" link.
- [x] **5.2 Sidebar.**
  - Group items: **Overview** (Speedometer, Wealth Chart, Overview), **Money** (Transactions, Budgets, Cash Flow, Recurring, Accounts), **Wealth** (Net Worth, Assets, Liabilities, Investments, Goals), **Insights** (Insights, Reports).
  - Remember the collapsed state in settings; `aria-label` and `aria-expanded` on the toggle; remove the `flushSync` workaround.
- [x] **5.3 Responsive navigation.**
  - 1280px and up: full sidebar. 768 to 1279px: icon rail.
  - Below 768px: a bottom bar (Home, Transactions, Goals, Insights, More) plus a floating "+" button; "More" opens the full navigation as a drawer.
- [x] **5.4 Header features.**
  - Command palette `Cmd/Ctrl+K` (search pages, transactions, accounts, categories, goals, reports; keyboard navigable).
  - "+ Add" menu: Expense, Income, Transfer, Goal contribution, Asset, Liability, Investment.
  - Notification bell with unread count and dropdown.
  - User menu: profile, settings, sign out.
  - Global period selector (Today, This week, This month, Last month, Quarter, Year, Custom), stored in the URL query `?period=`.
- [x] **5.5 Routing.**
  - Lazy-load every route with `React.lazy` and a skeleton `Suspense` fallback (replace the blank `return null` while auth loads).
  - Error boundary per route with a retry button; a proper 404 page; redirect to `/onboarding` on first use.
  - Move `App.jsx` routes into `routes/AppRoutes.jsx`; keep `App.jsx` for providers.
- [x] **5.6 Navigation behaviour.** On route change, scroll to top and move focus to the page `<h1>`.
- [x] **5.7 Keyboard shortcuts.** `g` then `d`/`t`/`b` to navigate, `n` for new transaction, `/` for search, `?` opens a shortcuts dialog. Ignore shortcuts while typing in a field.

**Done when:** every existing page works at 390px with the new shell, and navigation works by keyboard.

---

### Step 6: Wire the features (about 3 weeks)

Apply the **Page DoD (2.2)** to every task below. Replace each page's seed data with data-layer hooks and domain functions, break monolith pages into `components/<feature>/` pieces, delete page-level `<style>` blocks, and use the `ui/` primitives. The HTML previews from the design chat are the visual reference.

- [x] **6.1 Settings** (`/settings`, `components/settings/`): Profile, Appearance (theme, density, accent), Security (local profile only; password UI disabled with a note), Notifications preferences, Accounts link, Categories (add, edit, archive, colour and icon), Budget preferences, Currency and number format (live example), Data and Privacy (hide balances), Export data, Import data, Reset, Delete account (typed confirmation, local reset only).
- [x] **6.2 Onboarding** (`/onboarding`): six steps (welcome, goals, monthly income, add accounts, dashboard preferences, done) with a progress indicator and "Start with sample data" option. Sets `onboardingDone`.
- [x] **6.3 Accounts** (`/accounts`): list grouped by type, balances derived from transactions, add, edit, archive, view drawer with recent activity. Remove "Sync" and "Disconnect" from Phase 1 (or label them "Coming soon").
- [x] **6.4 Transactions:** full add, edit, delete, split and categorize; income, expense and transfer; filters (search, date, category, account, type, status) stored in the URL; pagination; bulk delete; transfers update both account balances; Undo toast after delete.
- [x] **6.5 Recurring:** add, edit, pause, delete; "Mark paid" creates a real transaction and advances the next due date; calendar and timeline from real dates.
- [ ] **6.6 Budgets:** per category and month, copy last month, over-budget highlighting with ▲ text, budget vs actual chart, trend chart, month selector.
- [ ] **6.7 Assets:** categories, add, edit, delete, valuation history (update value creates a valuation entry), allocation bar.
- [ ] **6.8 Liabilities:** all liability kinds, due-date status, repaid percent, analytics charts (balance over time from snapshots, interest, principal vs interest), debt-free projection with extra-payment slider.
- [ ] **6.9 Investments:** manual holdings and manual price updates with an "updated on" label, allocation donut, performance chart from snapshots, sortable and filterable holdings table.
- [ ] **6.10 Goals:** create, edit, delete, contribute (updates progress with animation), details view (ring, timeline, contribution history, actual vs projected chart).
- [ ] **6.11 Cash Flow:** metrics, income vs expenses chart (monthly, quarterly, yearly), trend, by category, month comparison; all from transactions.
- [ ] **6.12 Net Worth:** hero, chart with 1M, 6M, 1Y, 5Y, All from snapshots, assets and liabilities breakdown, tooltip with assets, liabilities and net worth.
- [ ] **6.13 Dashboard:** compose the real widgets (stat cards, net worth, cash flow, spending, budget health, recent transactions, upcoming payments, insights, goals), period selector, "Customize dashboard" drawer (show, hide, reorder; saved in settings), first-run empty state that points to onboarding.
- [ ] **6.14 Insights:** health score ring plus six dimensions, top priorities, sections with filters, "why it matters" toggle, dismiss with Undo, CTA links to the right page.
- [ ] **6.15 Reports:** generate from data for the selected period, report preview as a printable page (print stylesheet, `window.print()`), real CSV export for transactions, income, expense and cash-flow reports. Show "PDF via browser print" instead of a fake download.
- [ ] **6.16 Speedometer and Wealth Chart:** compute from entered data and snapshots only; remove random market noise; timeframes 1D, 1W, 1M, 1Y (drop 1m and 5m); estimate badges; pause when the tab is hidden; respect `prefers-reduced-motion`; show a clear empty state until there is at least 7 days of snapshots (or sample data).
- [ ] **6.17 Notifications** (`/notifications`): derived feed grouped by day, filters, mark read, dismiss with Undo, severity icons, bell integration.
- [ ] **6.18 Help** (`/help`): FAQ, keyboard shortcuts, privacy explanation, link to export. Delete `SectionPage.jsx`.
- [ ] **6.19 Landing and Login:** local-profile mode (`AUTH_MODE=mock`) with validation, show or hide password, "forgot password" explaining it is not available yet; Google button hidden unless `AUTH_MODE=api`.
- [ ] **6.20 Cleanup sweep.**
  - Remove legacy CSS aliases (`--s --t --t2 --b --p --pl --g --r --a --teal --bg --surface --text ...`) once nothing uses them.
  - `grep -R "<style>" src` returns nothing except where explicitly justified.
  - No hex colours outside `theme.css`.
  - No `console.log`. No unused files.

**Done when:** every page passes the Page DoD and all Phase 1 flows work with no backend.

---

### Step 7: Quality pass (about 3 days)

- [ ] **7.1 Accessibility:** run axe on every page in both themes; meet WCAG AA contrast; every chart has a summary and a table view; toasts announced; headings in order; Lighthouse accessibility 90 or more.
- [ ] **7.2 Responsive:** test 390, 768, 1024, 1280 and 1440px on every page; tables become cards on mobile; no horizontal page scroll; touch targets at least 40px.
- [ ] **7.3 Performance:** lazy-load charts; initial JS about 250 KB gzipped or less; isolate once-a-second updates so the whole page does not re-render; self-host Inter via `@fontsource`; Lighthouse performance 85 or more.
- [ ] **7.4 Motion:** respect `prefers-reduced-motion` everywhere; calm mode defaults on when it is set.
- [ ] **7.5 Privacy:** "hide balances" masks all amounts and charts; blur on app switch is optional.
- [ ] **7.6 Resilience:** storage-quota and corrupted-data screens with export-first recovery; offline-friendly (no network needed); error boundaries tested.
- [ ] **7.7 Security headers:** in `vercel.json` add `Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`. Sanitize CSV and JSON imports; escape CSV formula injection (cells starting `=`, `+`, `-`, `@`). Note for backend handoff: move the token to an httpOnly cookie and stop passing it through the URL.
- [ ] **7.8 Banners:** storage error banner, "using sample data" banner with a dismiss and clear option.

**Done when:** axe shows no serious issues; Lighthouse targets are met.

---

### Step 8: Tests, CI and deployment (about 2 days)

- [ ] **8.1 Coverage thresholds:** `src/domain` 90%, `src/api` 80%, `src/utils` 90%, overall 60%; CI fails below them.
- [ ] **8.2 Component tests:** forms (transaction, budget, goal, asset, liability), `Modal` focus trap, `Tabs` keyboard, `ConfirmDialog`, toast with Undo, theme provider.
- [ ] **8.3 End-to-end smoke (Playwright):** onboarding with sample data, add a transaction, create a budget, create a goal and contribute, export a CSV, toggle the theme, run at 390px and 1280px.
- [ ] **8.4 CI:** `.github/workflows/ci.yml` runs lint, format check, tests with coverage, build; add a Playwright job; Vercel preview on every PR; branch protection on `main` requiring CI and one review.
- [ ] **8.5 Docs:** real `README.md` (setup, scripts, structure, env, deploy), `CONTRIBUTING.md`, `docs/ARCHITECTURE.md` (folder map, data flow), `docs/api-contract.md` (generated from the `src/api` function signatures and zod schemas: this becomes the backend's starting spec).
- [ ] **8.6 Deploy:** Vercel project with Framework Preset Vite; set `VITE_AUTH_MODE=mock`; confirm deep links work (`/budgets` on refresh).

---

### Step 9: Release checklist and backend handoff

- [ ] Every Phase 1 flow works with no backend and data persists across reloads.
- [ ] Export then import round-trips exactly.
- [ ] No demo or sample data unless the user loaded it; no console errors.
- [ ] Lint, tests, build, e2e green; domain coverage 90% or more.
- [ ] Lighthouse accessibility 90 or more and performance 85 or more.
- [ ] Every page works at 390px, in both themes, with empty, loading and error states.
- [ ] `docs/api-contract.md` reviewed and agreed.

**Backend handoff (after Phase 1):** only the bodies of `src/api/*` change. Replace `localClient` with an HTTP client (shared fetch, `ApiError`, 401 handling, retries), switch `VITE_AUTH_MODE=api`, move the token to an httpOnly cookie, and migrate local data with a one-time "import to account" flow. Query hooks, pages and domain code stay as they are.

---

## 4. Target folder structure

```
src/
  api/            client.js, storage.js, errors.js, auth.js, transactions.js, accounts.js, ...
  assets/
  components/
    ui/           Button, Modal, Tabs, Field, ... and ui/charts/
    layout/       AppShell, PageContainer, PageHeader, GlobalSidebar, MobileNav, CommandPalette, ...
    dashboard/ transactions/ budgets/ cash-flow/ goals/ net-worth/ investments/
    assets/ liabilities/ recurring/ reports/ insights/ settings/ accounts/
    notifications/ speedometer/ wealth-chart/ onboarding/
  config/         env.js
  context/        ThemeContext, ToastContext, SettingsContext, AuthContext
  data/sample/    sample data (relative dates)
  domain/         schemas/, netWorth.js, cashFlow.js, budgets.js, goals.js, liabilities.js, ...
  hooks/          useTheme, useToast, useSettings, useDocumentTitle, queries/
  pages/          XPage.jsx (thin: composition only)
  routes/         App.jsx (providers), AppRoutes.jsx
  styles/         theme.css, base.css
  utils/          money.js, date.js, percent.js, clock.js, id.js
```

Rules: pages stay thin; components never touch storage; domain has no React; one component per file; folder names plural kebab-case; component files PascalCase.

## 5. Conventions

- **Branches:** `feat/6-4-transactions`, `fix/1-3-transaction-modal`, `chore/0-5-alias`, `docs/...`.
- **Commits:** Conventional Commits, with the task id: `feat(6.4): add transaction edit and delete`.
- **PRs:** one task per PR, under about 400 changed lines where possible, using the PR template.
- **Never** commit `.env`, secrets, or `node_modules`.

## 6. Risks

| Risk                         | Mitigation                                                                |
| ---------------------------- | ------------------------------------------------------------------------- |
| Agent redesigns the UI       | The HTML previews are the visual reference; reject visual drift in review |
| Money bugs                   | Paise integers, domain tests first, review every calculation by hand      |
| Scope creep into Phase 2     | Phase 1 scope list above; park ideas in `docs/PHASE2.md`                  |
| Big PRs                      | One task per PR; split anything above about 400 lines                     |
| Agent weakens tests to pass  | Reviewer rule: tests may only change with a stated reason                 |
| localStorage limits and loss | Export reminders, quota banner, import and reset flows                    |
