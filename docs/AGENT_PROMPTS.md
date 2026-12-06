# Agent prompts

Copy, paste, replace the `<...>` parts. Start a **fresh chat for each task** so the agent does not drift. The agent should already read `AGENTS.md` (your tool's rules file points to it).

---

## 1. Start a task

```
Read AGENTS.md, docs/PLAN.md and docs/DECISIONS.md.
Do task <ID> only (<title>). Do not start any other task.
First show me a short plan: the files you will add or change, and anything unclear.
Wait for my approval before writing code.
```

## 2. Implement after approving the plan

```
Plan approved. Implement task <ID>.
Follow AGENTS.md (no inline <style>, no hex colours, paise integers, clock.js for dates, reuse components/ui).
Run: npm run lint && npm run format:check && npm test --if-present && npm run build.
Then tick the task in docs/PLAN.md, update the NEXT TASK line, and report in the format from AGENTS.md section 13.
```

## 3. Domain code (Step 4: tests first)

```
Task <ID>: implement src/domain/<file>.js.
Write the tests first in src/domain/<file>.test.js, covering: empty data, zero, negative values, yearly billing, month boundaries, leap years, large amounts.
Show me the test list before implementing. Then implement until the tests pass.
Do not change a test to make it pass unless the requirement changed, and tell me why.
```

## 4. Wire a page (Step 6)

```
Task <ID>: wire <PageName> to real data.
Reference: the HTML design preview (attached) and the Page DoD in docs/PLAN.md section 2.2.
Replace seed data with hooks from src/hooks/queries and functions from src/domain.
Split the page into components under src/components/<feature>/, use ui/ primitives, delete the page's <style> block.
Add empty, loading and error states, mobile layout (390px), and a component test for the main interaction.
List every Page DoD item and confirm each one.
```

## 5. Add a UI primitive (Step 2)

```
Task 2.4: add the <Component> primitive in src/components/ui/<Component>.jsx.
Tailwind plus tokens only. Accessibility: <specific requirements, for example focus trap, aria roles, keyboard>.
Add a unit test of its main behaviour and add it to the /dev/ui showcase in all states and both themes.
```

## 6. Review the agent's diff (use a second chat or agent)

```
Review this diff against AGENTS.md and the task's "Done when" in docs/PLAN.md.
Check: scope creep, floating-point money, hardcoded dates or colours, inline <style>, defaultProps, missing a11y (labels, roles, focus), missing empty/loading/error states, weakened tests, unrelated changes.
Return: blocking issues, non-blocking suggestions, and anything you could not verify.
```

## 7. Accessibility audit of a page

```
Audit <PageName> for accessibility.
Check landmarks and heading order, labels, keyboard use, focus order, modal focus trap, contrast in both themes, status not by colour alone, chart text alternatives.
List problems with file and line, then fix them. Re-run lint and tests.
```

## 8. Fix a CI failure

```
CI failed: <paste the log>.
Find the root cause. Fix it in the smallest way.
Do not disable lint rules, skip tests or loosen thresholds.
If it fails twice, stop and explain.
```

## 9. Resume after an interruption

```
Read AGENTS.md and docs/PLAN.md. Run git status and git log -5.
Tell me which task was in progress, what is done, and what is left. Do not change anything yet.
```

## 10. Wrap up a step

```
Step <N> is finished. Verify every task in the step against its "Done when".
Run the full verification, list anything unchecked, and summarise risks for the next step. Do not start the next step.
```
