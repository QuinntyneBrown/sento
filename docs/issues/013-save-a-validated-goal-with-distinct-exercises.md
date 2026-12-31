# 013 — Save a validated goal with distinct exercises

**Status:** Open · **Type:** Slice · **Journey:** J02 · **Effort:** 2 days

## Goal

Set a goal, choose exercises and correct errors before saving. Use an IndexedDB transaction after the shared-profile warning.

## Dependencies

[006 — Practice privately without writing an answer](006-practice-privately-without-writing-an-answer.md)

## Requirements

[L2-010 Personal plan creation](../specs/L2.md#l2-010-personal-plan-creation) · [L2-013 Private reflection and storage](../specs/L2.md#l2-013-private-reflection-and-storage)

## Design

[Manage a plan](../detailed-designs/practice/manage-a-plan/README.md) · [Control personal data](../detailed-designs/privacy/control-personal-data/README.md)

- HTML states — [editor / default](../mocks/pages/editor/default.html) · [editor / invalid](../mocks/pages/editor/invalid.html) · [editor / edge](../mocks/pages/editor/edge.html) · [editor / selected](../mocks/pages/editor/selected.html) · [editor / submitting](../mocks/pages/editor/submitting.html) · [plan / default](../mocks/pages/plan/default.html)
- Magic Patterns — [editor / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=kpsBUynsK9D8mTcRpEnJhB) · [editor / invalid](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=t4Uver2Dr8g43cezw5Mgiw) · [editor / edge](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=aapevuWZhk6JU12v5dBsCd) · [editor / selected](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=sxy5mjsNZQgRL7zVpMxWvf) · [editor / submitting](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=gtrAJ1SULGJP99Ps8QspTj) · [plan / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=emRabikdBkChQNXCjaCXqK). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`, `--color-danger-fg`, `--space-4`, `--color-success-fg`
- Components — [form-field](../design-system/components/form-field.html) · [textarea](../design-system/components/textarea.html) · [checkbox](../design-system/components/checkbox.html) · [progress-bar](../design-system/components/progress-bar.html)
- Patterns — [forms](../design-system/patterns/forms.html) · [feedback](../design-system/patterns/feedback.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, PlanEditor, PersonalPlanPage for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially a valid submit produces no durable plan. Correct a 201-code-point draft, save twice and reopen one record. Apply the same warning before the first guided write.

### L2-010.1

Given a new draft, when a trimmed goal of 1 through 200 Unicode code points and at least one distinct published exercise are saved, then one plan appears with that goal, selected exercises and zero completed.

PlanEditor saves padded single symbol and 200 supplementary characters separately with E1. Check trimmed goal and zero count.

`npx playwright test tests/acceptance/manage-a-plan.spec.mjs -g 'L2-010.1'`

### L2-010.2

Given a blank goal, 201 code points or no exercises, when saving, then the first invalid field receives focus, each invalid field has a linked explanation, valid input remains and no plan is created.

Submit spaces, 201 emoji, empty selection and combined errors. Check focus, descriptions, preserved valid fields and unchanged list.

`npx playwright test tests/acceptance/manage-a-plan.spec.mjs -g 'L2-010.2'`

### L2-010.3

Given a corrected draft with repeated selection of one exercise, when saved twice in quick succession, then one plan with one copy of that exercise exists.

Correct the blank draft, select E1 twice and double-submit. Count one row and one item after reload.

`npx playwright test tests/acceptance/manage-a-plan.spec.mjs -g 'L2-010.3'`

### L2-013.2

Given first save, when the learner reviews the form, then it explains local storage, shared-profile visibility, loss on clearing data and the need to avoid sensitive details before submission.

Inspect disclosure before guided start and personal submit in separate clean profiles.

`npx playwright test tests/acceptance/control-personal-data.spec.mjs -g 'L2-013.2'`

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
