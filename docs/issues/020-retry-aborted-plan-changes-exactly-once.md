# 020 — Retry aborted plan changes exactly once

**Status:** Open · **Type:** Slice · **Journey:** J14 · **Effort:** 2 days

## Goal

Retry a failed save or deletion without duplicating changes. Fault each write at transaction completion.

## Dependencies

[015 — Add a lesson exercise to a saved plan](015-add-a-lesson-exercise-to-a-saved-plan.md) · [017 — Reopen and revise one of two similar plans](017-reopen-and-revise-one-of-two-similar-plans.md) · [019 — Cancel or confirm deletion of one plan](019-cancel-or-confirm-deletion-of-one-plan.md)

## Requirements

[L2-021 Failed writes and damaged records](../specs/L2.md#l2-021-failed-writes-and-damaged-records)

## Design

[Retry an action](../detailed-designs/recovery/retry-an-action/README.md)

- HTML states — [editor / error](../mocks/pages/editor/error.html) · [add / failed](../mocks/dialogs/add/failed.html) · [delete / failed](../mocks/dialogs/delete/failed.html) · [progress / danger](../mocks/notifications/progress/danger.html)
- Magic Patterns — [editor / error](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=fHGDLetEmVESeezsMArYgJ) · [add / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=nEo91meymet7iS7KEeMLDW) · [delete / failed](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=uGYxbtKPNKhtb1cbYJVqtu) · [progress / danger](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=tCSZihPn6NyoVuDLqU9h6Y). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`, `--color-danger-fg`, `--space-4`, `--color-success-fg`
- Components — [form-field](../design-system/components/form-field.html) · [textarea](../design-system/components/textarea.html) · [checkbox](../design-system/components/checkbox.html) · [dialog](../design-system/components/dialog.html) · [select](../design-system/components/select.html) · [button](../design-system/components/button.html) · [toast](../design-system/components/toast.html)
- Patterns — [forms](../design-system/patterns/forms.html) · [dialogs](../design-system/patterns/dialogs.html) · [notifications](../design-system/patterns/notifications.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, PlanEditor, AddDialog, ConfirmDialog, StatusNotice for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially abort discards the pending edit. Restore storage, retry twice and verify a single commit. Reuse these cases for guided and clear-all writes when added.

### L2-021.1

Given storage denied or full, when creating, updating or deleting, then no success is reported, prior saved data remains intact and the pending change remains available for retry in the current view.

Inject denial and quota aborts separately for create, edit, check and delete. Inspect old record and pending UI.

`npx playwright test tests/acceptance/retry-an-action.spec.mjs -g 'L2-021.1'`

### L2-021.2

Given restored storage, when retry succeeds, then exactly one change persists across reload and the error clears.

Restore adapter for each previous case. Retry twice and compare one durable mutation after reload.

`npx playwright test tests/acceptance/retry-an-action.spec.mjs -g 'L2-021.2'`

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

Parent — [012 — Build and protect a personal routine](012-build-and-protect-a-personal-routine.md). J14 in [journeys](../journeys.md) — Recover an unsaved change. Block completion on missing prerequisite evidence or an unresolved acceptance failure.
