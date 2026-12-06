# AGENTS.md: Rules for AI coding agents working on WealthFlow Frontend

Read this file fully before every task. It applies to any agent (Cursor, Copilot, Windsurf, Codex, Gemini, Claude Code). If a rule here conflicts with a request, stop and ask.

## 1. What this project is

WealthFlow is a personal finance web app. **Phase 1** is a frontend-only version that works with no backend: manual income and expense entry, accounts, assets, liabilities, investments, net worth, cash flow, budgets, goals, reports, insights, and two signature screens (Wealth Speedometer and Wealth Chart). Data is stored locally behind functions shaped like the future API.

- Execution plan: `docs/PLAN.md` (the source of truth for what to do next)
- Locked decisions: `docs/DECISIONS.md` (do not change without a new decision entry)
- Reusable prompts: `docs/AGENT_PROMPTS.md`

## 2. Scope

- Work **only** in this repository (`WealthFlow-Frontend`). Never touch other repositories, including `WealthFlow-Backend`.
- Do **only the next unchecked task** in `docs/PLAN.md` (see "NEXT TASK" at the top), or the task the user names. Do not start other tasks, refactor unrelated code, or "improve" things you were not asked about.
- Phase 2 items (backend, UPI, bank sync, live market data, circles, what-if) are out of scope. If you have an idea, add one line to `docs/PHASE2.md` and move on.

## 3. Tech stack and commands

React 19, Vite, React Router 7, Tailwind 3 (with CSS-variable tokens), Recharts, lucide-react, ESLint 9, Prettier. Planned additions are in `docs/PLAN.md` (Vitest, React Testing Library, zod, TanStack Query, Playwright). Node version: see `.nvmrc`.

```
npm ci                  # install
npm run dev             # start dev server
npm run lint            # ESLint
npm run format          # Prettier write
npm run format:check    # Prettier check
npm test                # Vitest (after task 2.0)
npm run build           # production build
```

Before every commit, run: `npm run lint && npm run format:check && npm test --if-present && npm run build`. Do not commit if any step fails.

## 4. Architecture rules

- Folder convention: thin `src/pages/XPage.jsx` composing pieces from `src/components/<feature>/`. Keep this structure.
- Folder names are plural kebab-case (`transactions`, `cash-flow`, `net-worth`). Component files are PascalCase, one component per file.
- Shared building blocks live in `src/components/ui/` (Button, Modal, Tabs, Field, ...). **Reuse them; do not create a second copy.** If a primitive is missing, add it to `ui/` first (with a test), then use it.
- Pages and components never read or write `localStorage` or `fetch` directly. They use hooks in `src/hooks/queries/`, which call `src/api/*`.
- Business calculations live in `src/domain/` as **pure functions** (no React, no storage, no `Date.now()`; use `clock.js`). Every domain function has tests.
- Seed or sample data lives only in `src/data/sample/`. Never place data arrays inside page or component files.
- Use the `@/` import alias for new code.
- Do not add new dependencies without saying why in the PR description.

## 5. Coding standards

- Function components and hooks only. Follow the Rules of Hooks. No class components.
- **No `defaultProps`** (removed for function components in React 19). Use default parameters.
- No `console.log` left in committed code.
- Every `<button>` has an explicit `type`. Icon-only buttons need an `aria-label`.
- Do not mutate props or state. Keep components small; extract hooks when logic grows.
- Handle `loading`, `empty` and `error` states for every data-driven view.
- Prefer early returns and clear names over comments. Comment the "why", not the "what".
- Do not leave dead code, commented-out code, or unused files.

## 6. Styling and design system

- Use **Tailwind utilities with the token classes** (`bg-surface`, `text-content-muted`, `border-line`, `bg-primary`, ...). Use `clsx` for conditional classes.
- **No inline `<style>` blocks** and no page-specific CSS files. Global CSS lives only in `src/styles/`.
- **No hardcoded hex colours** outside `src/styles/theme.css`. Add a token instead.
- Every screen must work in **dark and light** themes, and at **390, 768, 1024, 1280, 1440px**.
- Use the z-index tokens (`--z-header`, `--z-drawer`, `--z-modal`, `--z-toast`). Never use raw numbers.
- The HTML design previews are the visual reference. Match layout, spacing and hierarchy. Do not redesign.
- Respect `prefers-reduced-motion`. Animations must be subtle and optional.

## 7. Accessibility (required, not optional)

- Semantic landmarks: one `<header>`, `<nav aria-label>`, `<main id="main">` per page; one `<h1>` per page; headings in order.
- Every form control has a visible `<label htmlFor>`; errors are linked with `aria-describedby`.
- Modals and drawers: `role="dialog"`, `aria-modal`, `aria-labelledby`, focus trap, Esc closes, focus returns to the trigger.
- Custom controls use the correct roles: toggle is `role="switch"` with `aria-checked`; tabs follow the tabs pattern with arrow keys.
- **Never rely on colour alone.** Status uses text or icons (▲ ▼ ✓). Money shows a sign.
- Charts need an `aria-label` summary and a "view as table" option.
- Text contrast must meet WCAG AA in both themes. Use the `*-text` tokens for coloured text.
- Everything works with keyboard only; focus is always visible.

## 8. Money, dates and data rules

- **Money is stored and calculated as integer paise.** Never use floating-point math on money. Convert only for display with `formatMoney`.
- Dates are ISO strings (`YYYY-MM-DD`). Get "today" only from `src/utils/clock.js`. Never hardcode a date or use `new Date()` in components or domain code.
- Account balances are derived (`openingBalance + Σ transactions`), never stored. Transfers are excluded from income and expense totals.
- Anything computed from estimates (property value growth, speed) must be labelled "Estimate" in the UI.
- Validate every create and update with the zod schemas in `src/domain/schemas/`.
- Never log, export or send user financial data anywhere except through the explicit export feature.

## 9. Testing rules

- Write tests with the code. Domain code: **write the tests first**.
- Required edge cases for money and date logic: empty data, zero, negative values, yearly billing, month boundaries, leap years, large amounts.
- **Never weaken, skip, or delete a test just to make it pass.** A test may change only if the requirement changed, and the PR must say why.
- Component tests use React Testing Library and test behaviour (what the user sees and does), not implementation details.

## 10. Git and PR workflow

- Never commit to `main`. Create a branch per task: `feat/6-4-transactions`, `fix/1-3-transaction-modal`, `chore/0-5-alias`.
- Conventional Commits with the task id: `feat(6.4): add transaction edit and delete`.
- One task per pull request, ideally under 400 changed lines. Split larger work.
- Fill in `.github/pull_request_template.md`.
- After the work, tick the task box in `docs/PLAN.md` and update the "NEXT TASK" line in the same PR.
- Never commit `.env`, secrets, tokens, or `node_modules`.

## 11. Forbidden actions

- Do not push to `main`, force-push, rewrite history, or delete branches you did not create.
- Do not modify CI, lockfiles or config files unless the task says so.
- Do not install or run anything that sends project data to external services.
- Do not invent API endpoints, data, or requirements. Ask instead.
- Do not touch other repositories.

## 12. How to work (every task)

1. Read `docs/PLAN.md` (find the task), `docs/DECISIONS.md`, and the relevant existing files.
2. Write a short plan: files you will change or add, in 5 to 10 lines. If anything is unclear, ask one focused question before coding.
3. Implement the smallest change that meets the task's "Done when".
4. Run the verification command from Section 3. Fix failures.
5. Check manually (describe what you checked): dark and light themes, 390px and desktop, keyboard use.
6. Update `docs/PLAN.md`, commit, and report using the format below.

If a check fails twice for the same reason, **stop and explain** what you tried. Do not work around it, disable rules, or change tests to pass.

## 13. Report format when you finish a task

```
Task: <id and title>
Changed: <files, grouped>
Added tests: <list>
Verified: lint / format / test / build results; themes; mobile; keyboard
Decisions or assumptions: <anything the reviewer should check>
Not done / follow-ups: <anything left>
```

## 14. When to stop and ask

- A requirement is ambiguous or conflicts with `docs/DECISIONS.md`.
- The task needs a dependency, a config change, or a file outside the task's scope.
- A calculation involving money has more than one reasonable interpretation.
- You are tempted to redesign a screen or change the architecture.
