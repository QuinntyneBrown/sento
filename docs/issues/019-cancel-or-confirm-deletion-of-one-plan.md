# 019 — Cancel or confirm deletion of one plan

**Status:** Open · **Type:** Slice · **Journey:** J18 · **Effort:** 1 day

## Goal

Confirm or cancel deleting one plan or clearing all Sento records. Select P among matching titles.

## Dependencies

[017 — Reopen and revise one of two similar plans](017-reopen-and-revise-one-of-two-similar-plans.md)

## Requirements

[L2-014 Removal and control](../specs/L2.md#l2-014-removal-and-control)

## Design

[Control personal data](../detailed-designs/privacy/control-personal-data/README.md)

- HTML states — [delete / default](../mocks/dialogs/delete/default.html) · [delete / busy](../mocks/dialogs/delete/busy.html) · [removal / success](../mocks/notifications/removal/success.html)
- Magic Patterns — [delete / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=nopMXktGVeProDxsqsJuLg) · [delete / busy](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=kUkZPzrwcrjHK1LXLwER1T) · [removal / success](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=bVne8GxALGHdBKBdNSrAzk). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`, `--color-danger-fg`, `--space-4`, `--color-success-fg`
- Components — [dialog](../design-system/components/dialog.html) · [button](../design-system/components/button.html) · [toast](../design-system/components/toast.html)
- Patterns — [dialogs](../design-system/patterns/dialogs.html) · [notifications](../design-system/patterns/notifications.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, ConfirmDialog, StatusNotice for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially Back can redisplay a removed record. Escape before committing, reopen and confirm, then inspect Q and refresh with a stale editor open.

### L2-014.1

Given two saved plans, when deletion of one is cancelled, then both remain unchanged.

Cancel P removal then reopen P and Q and compare summaries.

`npx playwright test tests/acceptance/control-personal-data.spec.mjs -g 'L2-014.1'`

### L2-014.2

Given confirmation naming the selected plan and warning of permanent loss, when deletion succeeds, then its record disappears from storage and Back and reload cannot restore it while the other plan remains.

Confirm P by name. Inspect key absence then Back and reload. Reopen Q.

`npx playwright test tests/acceptance/control-personal-data.spec.mjs -g 'L2-014.2'`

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

Parent — [012 — Build and protect a personal routine](012-build-and-protect-a-personal-routine.md). J18 in [journeys](../journeys.md) — Remove personal data. Block completion on missing prerequisite evidence or an unresolved acceptance failure.
