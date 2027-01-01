# 031 — Clear all Sento work without affecting other data

**Status:** Open · **Type:** Slice · **Journey:** J18 · **Effort:** 1 day

## Goal

Confirm or cancel deleting one plan or clearing all Sento records. Seed both stores and an unrelated key.

## Dependencies

[028 — Resume, review and reopen completed steps](028-resume-review-and-reopen-completed-steps.md) · [019 — Cancel or confirm deletion of one plan](019-cancel-or-confirm-deletion-of-one-plan.md)

## Requirements

[L2-014 Removal and control](../specs/L2.md#l2-014-removal-and-control)

## Design

[Control personal data](../detailed-designs/privacy/control-personal-data/README.md)

- HTML states — [clear / default](../mocks/dialogs/clear/default.html) · [clear / failed](../mocks/dialogs/clear/failed.html) · [removal / cleared](../mocks/notifications/removal/cleared.html) · [plans / empty](../mocks/pages/plans/empty.html)
- Magic Patterns — [clear / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=f7XezSQveKKzL2cMzXk25m) · [clear / failed](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=dkr4emPUSffm66g2BzatGZ) · [removal / cleared](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=n2ofJoaiAaX97bd1VUMGPR) · [plans / empty](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=qtGGuEQ1KWrGkNpLRnw1Vh). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`, `--color-danger-fg`, `--space-4`, `--color-success-fg`
- Components — [dialog](../design-system/components/dialog.html) · [button](../design-system/components/button.html) · [toast](../design-system/components/toast.html) · [card](../design-system/components/card.html) · [empty-state](../design-system/components/empty-state.html)
- Patterns — [dialogs](../design-system/patterns/dialogs.html) · [notifications](../design-system/patterns/notifications.html) · [empty-error](../design-system/patterns/empty-error.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, ConfirmDialog, StatusNotice, PlansPage for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially guided flags survive clearing. Abort and retain both stores, then confirm and retry atomically before reopening home.

### L2-014.3

Given guided and personal progress, when clear-all is confirmed, then all Sento learner records disappear after reload and unrelated site data is unchanged.

Seed G, P and unrelated sentinel. Confirm clear and inspect sentinel and empty list after reload.

`npx playwright test tests/acceptance/control-personal-data.spec.mjs -g 'L2-014.3'`

Write each named case first. Confirm red on the missing outcome, fix setup errors or investigate unexpected passes before coding, then make the smallest passing change. Rerun, refactor and record green results and regressions under the [execution contract](implementation-plan.md).

## Definition of done

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [ ] 3. Magic Patterns design confirmed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing and `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated and pushed to `main`

## Verification

On `52a12b9` the new 390 light case failed because My plans lacked Clear all data. The criterion commands above pass across both themes and sizes on the synthetic candidate. Cancellation, denial, abort, retry and cross-tab guided reset preserve unrelated storage.

Regression commands are `npm run readiness` (including the full implemented acceptance suite) and `npm test`. Existing components and tokens cover this interaction, so step 5 needs no new primitives. Keep steps 3–4 and closure open for independent frame and mock review, admitted content with rights and editorial evidence, assistive technology and real devices. No release or journey credit.

After integration with 030, the same test checks Resume on Home before clearing, after rollback, after commit in another tab and on reopening Home.

## Notes

Parent — [022 — Learn by video and finish a guided plan](022-learn-by-video-and-finish-a-guided-plan.md). J18 in [journeys](../journeys.md) — Remove personal data. Block completion on missing prerequisite evidence or an unresolved acceptance failure.

## Failed dialog text

A dialog that showed a failure grew in place and moved. Chromium kept its
description from the earlier layout, so the text sat one pixel higher than in
the [failed mock](../mocks/dialogs/clear/failed.html). The delete, clear,
discard and add dialogs now lay their text out again when their content changes. Focus
still returns to the same control. L2-014.3 compares the failed dialog with a
fresh layout.
