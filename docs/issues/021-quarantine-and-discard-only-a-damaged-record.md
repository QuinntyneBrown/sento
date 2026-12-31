# 021 — Quarantine and discard only a damaged record

**Status:** Open · **Type:** Slice · **Journey:** J21 · **Effort:** 1 day

## Goal

Keep valid plans usable and confirm before discarding a damaged record. Seed Q beside a malformed flag.

## Dependencies

[020 — Retry aborted plan changes exactly once](020-retry-aborted-plan-changes-exactly-once.md)

## Requirements

[L2-021 Failed writes and damaged records](../specs/L2.md#l2-021-failed-writes-and-damaged-records)

## Design

[Retry an action](../detailed-designs/recovery/retry-an-action/README.md)

- HTML states — [plans / partial](../mocks/pages/plans/partial.html) · [discard / default](../mocks/dialogs/discard/default.html) · [discard / failed](../mocks/dialogs/discard/failed.html) · [removal / discarded](../mocks/notifications/removal/discarded.html)
- Magic Patterns — [plans / partial](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=cUDLyXvfRgv7PADbgoBTat) · [discard / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=kgi81ecpJP1hmxw8SKbyQU) · [removal / discarded](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=pSFg2y5GG8MjpRRPdTjTVq). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`, `--color-danger-fg`, `--space-4`, `--color-success-fg`
- Components — [card](../design-system/components/card.html) · [empty-state](../design-system/components/empty-state.html) · [dialog](../design-system/components/dialog.html) · [button](../design-system/components/button.html) · [toast](../design-system/components/toast.html)
- Patterns — [empty-error](../design-system/patterns/empty-error.html) · [dialogs](../design-system/patterns/dialogs.html) · [notifications](../design-system/patterns/notifications.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, PlansPage, ConfirmDialog, StatusNotice for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially one invalid record hides the list. Cancel discard, force an abort, retry with confirmation and reopen Q unchanged.

### L2-021.3

Given a malformed saved record, when opening plans, then valid records remain usable, the affected record is flagged without exposing raw data and discarding it requires confirmation.

Seed invalid Boolean beside Q. Open Q, cancel discard then confirm. Check only damaged key disappears.

`npx playwright test tests/acceptance/retry-an-action.spec.mjs -g 'L2-021.3'`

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

Parent — [012 — Build and protect a personal routine](012-build-and-protect-a-personal-routine.md). J21 in [journeys](../journeys.md) — Isolate a damaged plan. Block completion on missing prerequisite evidence or an unresolved acceptance failure.
