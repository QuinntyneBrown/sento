# 017 — Reopen and revise one of two similar plans

**Status:** Open · **Type:** Slice · **Journey:** J06 · **Effort:** 2 days

## Goal

Change goals or exercises while keeping progress on retained activities. Restart with equal goals and edit only P.

## Dependencies

[016 — Count, reverse and finish personal practice](016-count-reverse-and-finish-personal-practice.md)

## Requirements

[L2-012 Revisit and revise](../specs/L2.md#l2-012-revisit-and-revise)

## Design

[Manage a plan](../detailed-designs/practice/manage-a-plan/README.md)

- HTML states — [plans / long](../mocks/pages/plans/long.html) · [editor / edit](../mocks/pages/editor/edit.html) · [editor / invalid-edit](../mocks/pages/editor/invalid-edit.html) · [progress / updated](../mocks/notifications/progress/updated.html)
- Magic Patterns — [plans / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=x2Er6hbjjTUXPR3sBMMKBb) · [editor / edit](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=uq6iYgm9y1ME37tFoyQnGV) · [editor / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=kpsBUynsK9D8mTcRpEnJhB) · [progress / updated](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=k5bzeHKeSES59wqBzsZte3). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`, `--color-danger-fg`, `--space-4`, `--color-success-fg`
- Components — [card](../design-system/components/card.html) · [empty-state](../design-system/components/empty-state.html) · [form-field](../design-system/components/form-field.html) · [textarea](../design-system/components/textarea.html) · [checkbox](../design-system/components/checkbox.html) · [toast](../design-system/components/toast.html)
- Patterns — [empty-error](../design-system/patterns/empty-error.html) · [forms](../design-system/patterns/forms.html) · [notifications](../design-system/patterns/notifications.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, PlansPage, PlanEditor, StatusNotice for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially replacing E2 loses the retained check. Cancel an invalid empty edit, retry with E3 and verify both plans after restart.

### L2-012.1

Given two plans with identical goals, when the browser restarts with storage intact, then both are separately selectable and each shows its own exercise states.

Create P and Q with equal titles and different checks. Restart and open each by list position.

`npx playwright test tests/acceptance/manage-a-plan.spec.mjs -g 'L2-012.1'`

### L2-012.2

Given a plan with one completed and one unfinished item, when the unfinished item is replaced and the goal edited, then the retained item stays complete, the replacement starts incomplete and the new goal survives reload.

Edit P retaining done E1 and replacing E2 with E3. Reload and compare title and checkboxes.

`npx playwright test tests/acceptance/manage-a-plan.spec.mjs -g 'L2-012.2'`

### L2-012.3

Given an edit removing the last item, when save is attempted, then the minimum selection error appears and cancelling restores the saved plan unchanged.

Remove sole E1, save then cancel. Reopen P and compare with original.

`npx playwright test tests/acceptance/manage-a-plan.spec.mjs -g 'L2-012.3'`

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

Parent — [012 — Build and protect a personal routine](012-build-and-protect-a-personal-routine.md). J06 in [journeys](../journeys.md) — Revise a saved plan. Block completion on missing prerequisite evidence or an unresolved acceptance failure.
