# 016 — Count, reverse and finish personal practice

**Status:** Open · **Type:** Slice · **Journey:** J04 · **Effort:** 2 days

## Goal

Check or uncheck exercises, review progress and start another plan. Toggle E1 twice in P while Q stays untouched.

## Dependencies

[013 — Save a validated goal with distinct exercises](013-save-a-validated-goal-with-distinct-exercises.md)

## Requirements

[L2-011 Progress accounting](../specs/L2.md#l2-011-progress-accounting)

## Design

[Manage a plan](../detailed-designs/practice/manage-a-plan/README.md)

- HTML states — [plan / default](../mocks/pages/plan/default.html) · [plan / success](../mocks/pages/plan/success.html) · [progress / success](../mocks/notifications/progress/success.html)
- Magic Patterns — [plan / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=emRabikdBkChQNXCjaCXqK) · [plan / success](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=oPmiqiALJvuLFngtWr2UT4) · [progress / success](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=nPyoUFLu9LYGhgYgUR7vLn). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`, `--color-success-fg`
- Components — [progress-bar](../design-system/components/progress-bar.html) · [checkbox](../design-system/components/checkbox.html) · [toast](../design-system/components/toast.html)
- Patterns — [feedback](../design-system/patterns/feedback.html) · [notifications](../design-system/patterns/notifications.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, PersonalPlanPage, StatusNotice for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially the count doubles. Reject a stale change, refresh and uncheck the last item, then complete again and start another plan.

### L2-011.1

Given three exercises, when one is marked done twice, then progress reads 1 of 3 and 33 percent using nearest whole percent.

Set E1 true twice in P with E1–E3. Check count and percentage together.

`npx playwright test tests/acceptance/manage-a-plan.spec.mjs -g 'L2-011.1'`

### L2-011.2

Given all three done, when the last is unchecked, then completion clears and progress reads 2 of 3 and 67 percent after reload.

Uncheck E3 from full P and reload. Check incomplete badge and rounded summary.

`npx playwright test tests/acceptance/manage-a-plan.spec.mjs -g 'L2-011.2'`

### L2-011.3

Given the last outstanding exercise, when marked done, then the plan shows 100 percent, review and create-another actions and other plans remain unchanged.

Finish P with Q open in another view. Check both completion actions and unchanged Q.

`npx playwright test tests/acceptance/manage-a-plan.spec.mjs -g 'L2-011.3'`

Write each named case first. Confirm red on the missing outcome, fix setup errors or investigate unexpected passes before coding, then make the smallest passing change. Rerun, refactor and record green results and regressions under the [execution contract](implementation-plan.md).

## Definition of done

- [ ] 1. L1/L2 requirements added or updated
- [ ] 2. Journeys updated at start
- [ ] 3. Magic Patterns design confirmed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [ ] 6. Detailed design written
- [ ] 7. Acceptance tests written and failing, then passing and `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated and pushed to `main`

## Notes

Parent — [012 — Build and protect a personal routine](012-build-and-protect-a-personal-routine.md). J04 in [journeys](../journeys.md) — Track personal progress. Block completion on missing prerequisite evidence or an unresolved acceptance failure.
