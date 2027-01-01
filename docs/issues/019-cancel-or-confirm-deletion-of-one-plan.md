# 019 — Cancel or confirm deletion of one plan

**Status:** Blocked · **Type:** Slice · **Journey:** J18 · **Effort:** 1 day

## Goal

Confirm or cancel deleting plan P among matching titles. Keep Q intact. Issue 031 owns clearing all records.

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

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing and `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated and pushed to `main`

## Verification

Confirmed deletion refreshes other tabs without clearing an unrelated failed edit. See the [cross-tab regression](012-build-and-protect-a-personal-routine.md#cross-tab-recovery) for commands and baseline failures.

Run the two commands above against [control-personal-data.spec.mjs](../../tests/acceptance/control-personal-data.spec.mjs). Playwright serves the candidate at 390 × 844 touch and 1440 × 900 desktop in light and dark. The fixtures insert two synthetic plans with equal goals into IndexedDB. The learner checks Body scan in P through the real progress control.

- **L2-014.1** — All four cases failed without Delete plan at `39d1be9`. After integrating 017 at `318cca6`, the numbered plan still lacked the action. All four passed after adding the dialog. Cancel and Escape return focus to the opener. Reopening both cards after reload verifies summaries, individual checks and unchanged records.
- **L2-014.2** — The cancellation-only dialog named P and warned of permanent loss but confirmation was disabled. Twelve cases failed there, as did the additional pending-connection and last-plan checks. Back could not yet be reached. Twenty passed after enabling transactional deletion. Another test exposed a stale confirmation in a second tab. Dismissing it on invalidation brought the total to 24 passing cases. Coverage includes Escape during connection, denied writes, abort after the delete request, retry, a concurrent change, a stale editor, preservation of a Q draft, key absence, Back, reload and the empty list.
- **Integration** — Repeated both commands after integrating 016 at `958a276`. Four cancellation cases and 24 confirmation cases passed. Cancel and confirm share one dialog and ship together so the disabled intermediate action is never published. Regression checks passed with `npm test` (3 viewer tests) and `npx playwright test` (280 tests including the implemented acceptance suite).
- **Private links** — Integrating 018 at `076ffcb` exposed a stale open private view. After deletion the other tab lacked the unavailable alert. Rechecking its local key on removal and page restoration fixed the four new cases. Both named commands now pass 4 and 28 cases respectively, including Back to the private fragment, reload and return to Q.
- **Retry integration** — All 292 tests passed with 018. After 020 at `4d4602e`, replaced the temporary deletion peer with the real dialog in [retry-an-action.spec.mjs](../../tests/acceptance/retry-an-action.spec.mjs). The command `npx playwright test tests/acceptance/retry-an-action.spec.mjs -g "delete "` exposed eight missing storage instructions and eight prematurely hidden alerts. All 16 passed after explaining storage access and space, keeping the error visible while retrying and disabling repeated submission.
- **Design and skills** — Used implementing-issues and implementing-incrementally. Engineering-requirements traced L1-006 to L2-014. Confirmed Delete plan, Confirming removal, [Delete failed](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=uGYxbtKPNKhtb1cbYJVqtu) and Plan deleted in Sento. Writing-html-mocks and extracting-design-systems covered four dialog states and success in 20 viewport and theme combinations. The selection lists exercises to distinguish matching goals. Checks passed for 148 mocks, 63 design pages and 192 contrast pairs. Writing-software-design-documents covered the snapshot comparison and cross-tab refresh. Native JavaScript has no Angular, build, type-check or lint step. No browser exemptions.

**Remaining evidence.** The integrated 017 and 016 candidate still depends on approved exercises through 013 and 006. Obtain the approved files, manifest, signed rights inventory, detached signature and independently trusted reviewer key for 004. Verify admission, repeat the prerequisite journeys and rerun both commands on that material before closing 019. J18 remains at 0% of two days pending sign-off. Human design and assistive technology review remain separate. No deployment.

## Notes

Parent — [012 — Build and protect a personal routine](012-build-and-protect-a-personal-routine.md). J18 in [journeys](../journeys.md) — Remove personal data. Block completion on missing prerequisite evidence or an unresolved acceptance failure.

## Dialog parity

Delete, discard, clear and add dialogs match their default, busy and failed
HTML states. Focus stays on Cancel while a removal is pending and after it
fails, so a repeated Enter never retries a deletion. The failure explains that
nothing was removed and keeps the retry beside Cancel.

The page behind a dialog no longer scrolls. The design system cuts the page to
the window while a dialog is open, but its rule expects a wrapper inside the
body and the app puts that class on the body itself. Closing the dialog returns
the page to the same place. This also removed the last faint differences behind
the add and clear dialogs. The L2-017.4 dialog test first failed in all four
cases because the page behind still scrolled.
