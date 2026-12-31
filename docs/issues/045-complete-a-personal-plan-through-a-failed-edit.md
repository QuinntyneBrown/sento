# 045 — Complete a personal plan through a failed edit

**Status:** Open · **Type:** Slice · **Journey:** J24 · **Effort:** 2 days

## Goal

Test learning, planning and failure recovery on mobile and desktop. Run the full personal journey on each device.

## Dependencies

[042 — Verify contrast, touch targets and reduced motion](042-verify-contrast-touch-targets-and-reduced-motion.md) · [015 — Add a lesson exercise to a saved plan](015-add-a-lesson-exercise-to-a-saved-plan.md)

## Requirements

[L2-024 Journey regression tests](../specs/L2.md#l2-024-journey-regression-tests)

## Design

[Verify journeys](../detailed-designs/verification/verify-journeys/README.md)

- HTML states — [editor / invalid](../mocks/pages/editor/invalid.html) · [editor / error](../mocks/pages/editor/error.html) · [plan / success](../mocks/pages/plan/success.html) · [delete / default](../mocks/dialogs/delete/default.html)
- Magic Patterns — [editor / invalid](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=t4Uver2Dr8g43cezw5Mgiw) · [editor / error](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=fHGDLetEmVESeezsMArYgJ) · [plan / success](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=oPmiqiALJvuLFngtWr2UT4) · [delete / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=nopMXktGVeProDxsqsJuLg). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`, `--color-danger-fg`, `--space-4`, `--color-success-fg`
- Components — [form-field](../design-system/components/form-field.html) · [textarea](../design-system/components/textarea.html) · [checkbox](../design-system/components/checkbox.html) · [progress-bar](../design-system/components/progress-bar.html) · [dialog](../design-system/components/dialog.html) · [button](../design-system/components/button.html)
- Patterns — [forms](../design-system/patterns/forms.html) · [feedback](../design-system/patterns/feedback.html) · [dialogs](../design-system/patterns/dialogs.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, PlanEditor, PersonalPlanPage, ConfirmDialog, HomePage, DiscoveryPage, Card, LessonPage, ExercisePage, PlayerPanel, OutlinePage, PlansPage for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially the retried revision vanishes after restart. Correct a blank goal, recover the failed edit, complete and delete, verifying absence after reload.

### L2-024.2

Given the same device matrix, when each runs the personal journey, then the spec verifies invalid input, correction, exercise selection, creation, partial progress, failed save, retry, restart, revision, completion and confirmed deletion.

Personal journey on P. Assert linked error, corrected goal, partial count, failed edit, retry, restart, replacement, full count and absence after delete.

`npx playwright test tests/acceptance/verify-journeys.spec.mjs -g 'L2-024.2'`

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

## Notes

Parent — [043 — Prove both journeys before release](043-prove-both-journeys-before-release.md). J24 in [journeys](../journeys.md) — Verify both learner journeys. Block completion on missing prerequisite evidence or an unresolved acceptance failure.

## Verification

On b873ead, after correcting the test object's initialization order, the mapped L2-024.2 command failed in all four configurations. The retried put committed once but rebuilding the list hid the retained check. Successful edits now keep the revised card expanded by ID. The saved goal survived browser restart. The case verifies the prior committed plan during the abort, the revised goal after restart, replacement of the unfinished exercise, explicit completion and confirmed deletion through reload.

Run the command above on Chromium at touch-emulated 390 × 844 and desktop 1440 × 900 in both themes, followed by `npm run readiness` and `npm test`. Steps 3–4 await independent review of the existing editor and plan states. Step 5 is N/A because this reuses the expanded card and its controls. Keep 045 open pending 015 exercise approval and 042 review.
