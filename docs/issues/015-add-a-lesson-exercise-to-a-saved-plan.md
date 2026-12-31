# 015 — Add a lesson exercise to a saved plan

**Status:** Open · **Type:** Slice · **Journey:** J02 · **Effort:** 1 day

## Goal

Set a goal, choose exercises and correct errors before saving. Choose an existing plan from the lesson.

## Dependencies

[014 — Skip reflection and carry practice into a draft](014-skip-reflection-and-carry-practice-into-a-draft.md)

## Requirements

[L2-010 Personal plan creation](../specs/L2.md#l2-010-personal-plan-creation)

## Design

[Manage a plan](../detailed-designs/practice/manage-a-plan/README.md)

- HTML states — [add / default](../mocks/dialogs/add/default.html) · [add / duplicate](../mocks/dialogs/add/duplicate.html) · [add / failed](../mocks/dialogs/add/failed.html) · [editor / preselected](../mocks/pages/editor/preselected.html)
- Magic Patterns — [add / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=nEo91meymet7iS7KEeMLDW) · [add / duplicate](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=m4zjox4wGs8tLwYSX5nCLZ) · [editor / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=kpsBUynsK9D8mTcRpEnJhB). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`, `--color-danger-fg`, `--space-4`
- Components — [dialog](../design-system/components/dialog.html) · [select](../design-system/components/select.html) · [form-field](../design-system/components/form-field.html) · [textarea](../design-system/components/textarea.html) · [checkbox](../design-system/components/checkbox.html)
- Patterns — [dialogs](../design-system/patterns/dialogs.html) · [forms](../design-system/patterns/forms.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, AddDialog, PlanEditor for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially the chooser offers no existing destination. On a duplicate keep the original selection, switch to a new draft and verify the preselection.

### L2-010.4

Given an exercise opened from a lesson, when add to plan is chosen, then the learner can start a preselected draft or add it once to an existing plan.

ExercisePage opens E2 from article. Test new draft then add twice to P. Check one E2 per target.

`npx playwright test tests/acceptance/manage-a-plan.spec.mjs -g 'L2-010.4'`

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

Parent — [012 — Build and protect a personal routine](012-build-and-protect-a-personal-routine.md). J02 in [journeys](../journeys.md) — Create a personal plan. Block completion on missing prerequisite evidence or an unresolved acceptance failure.
