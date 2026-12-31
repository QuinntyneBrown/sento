# 021 — Quarantine and discard only a damaged record

**Status:** Blocked · **Type:** Slice · **Journey:** J21 · **Effort:** 1 day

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

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing and `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated and pushed to `main`

## Verification

A stale retry used to overwrite a row with an extra undefined field. The write now reports conflict. Confirmed discard clears the stale draft and private link. See the [cross-tab regression](012-build-and-protect-a-personal-routine.md#cross-tab-recovery) for commands and baseline failures.

**L2-021.3** — Run the command above against [retry-an-action.spec.mjs](../../tests/acceptance/retry-an-action.spec.mjs). Each case runs on the candidate at 390 × 844 touch and 1440 × 900 desktop in both themes with synthetic IndexedDB records.

- On `958a276` Q already opened. Eight tests failed because the generic unavailable card lacked the warning and discard action. All eight passed after integrating 018 and implementing the dialog. Cancel and Escape restore focus. Denial and an abort after the delete request leave both records intact. Reconfirming removes only the selected key. Q reopens checked after reload.
- A second damaged row, a missing exercise and a repair before confirmation verify the scope of removal. A further four tests failed when JSON comparison lost an unexpected undefined field and accepted a stale confirmation. Comparing the stored fields under the write lock brought all 12 cases to green. Unrecognized object types fail closed.
- After integrating 020, its double activation probe found four failures because the alert disappeared during retry. The dialog now retains the alert and disables Discard until completion. The fault adapter checks a quota abort and exactly one committed deletion.
- Checked Damaged record, Discard record and Record discarded on the Sento canvas. Existing mocks cover the derived busy and failed states. The five states passed 20 layout checks across the same devices and themes. The structure and contrast scripts passed for 148 mocks, 63 design pages and 192 contrast pairs.
- Used implementing-issues, implementing-incrementally, engineering-requirements, writing-html-mocks, extracting-design-systems and writing-software-design-documents. The native JavaScript candidate has no Angular, build, type-check or lint step. No browser exemption. `npm test` passed three viewer cases.

**Regression command.** Run `npx playwright test --output=../sento-021-results` from the workspace checkout. The default output location exposed a race when the privacy audit scanned a disappearing Chromium cache entry during L2-013.3. Keeping transient browser profiles outside the checkout preserves all worktree assertions.

**Pending integration.** The 020 candidate supplies the confirmation object and write fault adapter. Its deletion cases now use the 019 dialog. Repeat the recovery suite after approved exercises clear 004 and 006. J21 remains at 0% of one day until prerequisite sign-off. Human design and assistive technology reviews remain separate.

## Notes

Parent — [012 — Build and protect a personal routine](012-build-and-protect-a-personal-routine.md). J21 in [journeys](../journeys.md) — Isolate a damaged plan. Block completion on missing prerequisite evidence or an unresolved acceptance failure.
