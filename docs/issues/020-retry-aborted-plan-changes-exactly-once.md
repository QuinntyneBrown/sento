# 020 — Retry aborted plan changes exactly once

**Status:** Blocked · **Type:** Slice · **Journey:** J14 · **Effort:** 2 days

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

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing and `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated and pushed to `main`

## Verification

A refresh used to clear the retry button. Two retry activations after a sibling deletion now commit one revision. See the [cross-tab regression](012-build-and-protect-a-personal-routine.md#cross-tab-recovery) for commands and baseline failures.

Run the two commands above against [retry-an-action.spec.mjs](../../tests/acceptance/retry-an-action.spec.mjs). Playwright starts the native JavaScript candidate at 390 × 844 with touch and 1440 × 900 with a mouse, in light and dark themes. Synthetic P and Q share the same IndexedDB store. The [fault adapter](../../tests/acceptance/write-fault.mjs) aborts a real transaction after the mutation request succeeds but before commit. It supplies SecurityError and QuotaExceededError separately on the abort event. This simulates the two failure reasons without changing browser permissions or filling a disk.

| Criterion | Initial failure | Passing rerun |
| --- | --- | --- |
| L2-021.1 | On 318cca6 the editor already retained drafts. All 24 create, edit and lesson-add cases lacked recovery guidance for full storage. The eight progress cases exposed the same gap after integrating 958a276. | 40 passed. The original records and progress survive. No success appears. The current view retains the proposed change and focuses retry. |
| L2-021.2 | All 24 original cases hid the alert before commit, as did eight progress cases. Eight additional cases showed an error or conflict when another tab had already saved the exact draft. | 48 passed. Two synchronous activations leave retry disabled and the error visible during the write. Exactly one mutation commits on the original key. Reload confirms both the intended change and the untouched sibling. An identical peer save requires zero additional mutations. |

**Deletion.** All 16 deletion cases now exercise the real 019 confirmation dialog, including storage guidance and a disabled retry during commit.

**Preparation.** Implementing-issues and implementing-incrementally guided the checklist and acceptance tests. Engineering-requirements linked L1-009 to L2-021. Writing-html-mocks and extracting-design-systems covered Save failed, Add to plan, Update failed and Delete failed on the Sento canvas. The failed chooser derives from Add to plan. The four linked alerts fit both themes at 360, 390, 768, 1280 and 1440 pixels. Checks passed for 148 mocks, 63 design pages and 192 contrast pairs. Writing-software-design-documents clarified when to disable retry and clear the error. The candidate has no Angular, build, type-check or lint step. Both criteria run in the browser.

**Regression.** A simultaneous Playwright invocation removed a temporary restart profile. Running the suites sequentially restored all four L2-012.1 cases. Before integration with 018, `npm test` passed all 3 viewer cases and `npx playwright test` passed all 340 tests.

**Prerequisites.** J14 remains at 0% of two days until its prerequisites clear. Issues 015 and 017 still depend on approved exercises through 004 and 006. Verify the approved files, manifest, signed inventory, detached signature and independent reviewer key under 004. Repeat the prerequisite checks and both commands above on admitted content. Extend the fault matrix when guided writes and clear-all arrive. Human design and accessibility review remain separate. No deployment.

## Notes

Parent — [012 — Build and protect a personal routine](012-build-and-protect-a-personal-routine.md). J14 in [journeys](../journeys.md) — Recover an unsaved change. Block completion on missing prerequisite evidence or an unresolved acceptance failure.
