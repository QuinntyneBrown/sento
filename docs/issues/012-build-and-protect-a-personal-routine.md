# 012 — Build and protect a personal routine

**Status:** Open · **Type:** Epic · **Journey:** n/a · **Effort:** 14 days

## Goal

A learner can create, complete, revise and remove a plan without disclosing private work.

## Dependencies

[006 — Practice privately without writing an answer](006-practice-privately-without-writing-an-answer.md) · [010 — Search within a topic and clear zero results](010-search-within-a-topic-and-clear-zero-results.md)

## Requirements

[L2-005 Practical exercises](../specs/L2.md#l2-005-practical-exercises) · [L2-010 Personal plan creation](../specs/L2.md#l2-010-personal-plan-creation) · [L2-011 Progress accounting](../specs/L2.md#l2-011-progress-accounting) · [L2-012 Revisit and revise](../specs/L2.md#l2-012-revisit-and-revise) · [L2-013 Private reflection and storage](../specs/L2.md#l2-013-private-reflection-and-storage) · [L2-014 Removal and control](../specs/L2.md#l2-014-removal-and-control) · [L2-021 Failed writes and damaged records](../specs/L2.md#l2-021-failed-writes-and-damaged-records)

## Design

[Practice a skill](../detailed-designs/learning/practice-a-skill/README.md) · [Manage a plan](../detailed-designs/practice/manage-a-plan/README.md) · [Control personal data](../detailed-designs/privacy/control-personal-data/README.md) · [Retry an action](../detailed-designs/recovery/retry-an-action/README.md)


- HTML states — [editor / invalid](../mocks/pages/editor/invalid.html) · [plan / success](../mocks/pages/plan/success.html) · [delete / default](../mocks/dialogs/delete/default.html) · [plans / default](../mocks/pages/plans/default.html)
- Magic Patterns — [editor / invalid](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=t4Uver2Dr8g43cezw5Mgiw) · [plan / success](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=oPmiqiALJvuLFngtWr2UT4) · [delete / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=nopMXktGVeProDxsqsJuLg) · [plans / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=x2Er6hbjjTUXPR3sBMMKBb). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`, `--color-danger-fg`, `--space-4`, `--color-success-fg`
- Components — [form-field](../design-system/components/form-field.html) · [textarea](../design-system/components/textarea.html) · [checkbox](../design-system/components/checkbox.html) · [progress-bar](../design-system/components/progress-bar.html) · [dialog](../design-system/components/dialog.html) · [button](../design-system/components/button.html) · [card](../design-system/components/card.html) · [empty-state](../design-system/components/empty-state.html)
- Patterns — [forms](../design-system/patterns/forms.html) · [feedback](../design-system/patterns/feedback.html) · [dialogs](../design-system/patterns/dialogs.html) · [empty-error](../design-system/patterns/empty-error.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, PlanEditor, PersonalPlanPage, ConfirmDialog, PlansPage for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests

Start with a blank goal. Initially correction yields no saved plan. Retry a failed write, reopen the corrected plan, complete it and confirm removal without altering a sibling. Use the child test commands below as the ATDD suite.

## Slices

- [ ] [013 — Save a validated goal with distinct exercises](013-save-a-validated-goal-with-distinct-exercises.md) — L2-010.1, L2-010.2, L2-010.3, L2-013.2. [Candidate verified](013-save-a-validated-goal-with-distinct-exercises.md#verification), pending approved exercises through 006.
- [ ] [014 — Skip reflection and carry practice into a draft](014-skip-reflection-and-carry-practice-into-a-draft.md) — L2-005.2 passes with 013 on the candidate. Both await approved exercises.
- [ ] [015 — Add a lesson exercise to a saved plan](015-add-a-lesson-exercise-to-a-saved-plan.md) — L2-010.4. [Candidate verified](015-add-a-lesson-exercise-to-a-saved-plan.md#verification), pending approved exercises through 014.
- [ ] [016 — Count, reverse and finish personal practice](016-count-reverse-and-finish-personal-practice.md) — L2-011.1, L2-011.2, L2-011.3. [Candidate verified](016-count-reverse-and-finish-personal-practice.md#verification), pending 013 admission.
- [ ] [017 — Reopen and revise one of two similar plans](017-reopen-and-revise-one-of-two-similar-plans.md) — L2-012.1, L2-012.2, L2-012.3 · Verified with 016 controls. Awaiting approved exercises.
- [ ] [018 — Keep goals within the original browser profile](018-keep-goals-within-the-original-browser-profile.md) — L2-013.3, L2-013.4. [Candidate verified](018-keep-goals-within-the-original-browser-profile.md#verification), pending 017 and 010.
- [ ] [019 — Cancel or confirm deletion of one plan](019-cancel-or-confirm-deletion-of-one-plan.md) — L2-014.1, L2-014.2. [Candidate verified](019-cancel-or-confirm-deletion-of-one-plan.md#verification), pending prerequisite sign-off through 017.
- [ ] [020 — Retry aborted plan changes exactly once](020-retry-aborted-plan-changes-exactly-once.md) — L2-021.1, L2-021.2 · Verified with the 019 dialog. Awaiting approved exercises.
- [ ] [021 — Quarantine and discard only a damaged record](021-quarantine-and-discard-only-a-damaged-record.md) — L2-021.3. [Candidate verified](021-quarantine-and-discard-only-a-damaged-record.md#verification), pending approval through 020.

## Notes

The [integrated practice check](016-count-reverse-and-finish-personal-practice.md#verification) connects 013–016 on synthetic content. Keep the child release checks open through admission and independent review.

Effort is the sum of the children. Use their criterion tests and [execution contract](implementation-plan.md) for acceptance. Start with the missing outcome in 013. Require green success, failure and recovery cases across all children before closing. External prerequisites apply to the children that link them.

## Cross-tab recovery

On 5fffe5b, deleting Q removed the retry for P, retrying a stale edit
overwrote a damaged row and confirmed discard left a private view visible.
All 12 new cases failed across the two viewport sizes and both themes.
All 12 passed with separate read and edit alerts, complete snapshot comparison
and a refresh after committed discard. These checks use synthetic plans.

Run sequentially from the repository root for 017–021. The first command
reproduces the focused matrix. The remaining commands check all affected
paths, the full candidate and the viewer.

```sh
npx playwright test tests/acceptance/{control-personal-data,retry-an-action}.spec.mjs -g 'pending revision|forgets a damaged' --fully-parallel --workers=4 --output=../green
npx playwright test tests/acceptance/{manage-a-plan,control-personal-data,retry-an-action}.spec.mjs --fully-parallel --workers=4 --output=../affected
npm run readiness
npm test
```
