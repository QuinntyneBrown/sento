# 013 — Save a validated goal with distinct exercises

**Status:** Blocked · **Type:** Slice · **Journey:** J02 · **Effort:** 2 days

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

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing and `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated and pushed to `main`

## Verification

The reader now opens My plans directly. The [integrated practice check](016-count-reverse-and-finish-personal-practice.md#verification) saves a preselected exercise with a second choice and checks both after reload.

Run `node tools/candidate.mjs` and open [My plans](http://127.0.0.1:4322/plans). The static reader uses the active candidate catalogue and verifies each exercise against its versioned body. The form shows the warning before Save plan. The guided preview uses the same notice before Start in a separate profile.

The commands above target [manage-a-plan.spec.mjs](../../tests/acceptance/manage-a-plan.spec.mjs) and [control-personal-data.spec.mjs](../../tests/acceptance/control-personal-data.spec.mjs). At `dfd5735` there was no editor route. A temporary test server exposed the mock controls and an inert submit action. After correcting its HTML response type, all four commands reached the intended missing outcomes. The temporary form was removed before implementation. Final runs exercised the real editor with the five exercise pairs from 011.

| Criterion | Before | Passing rerun at 390 × 844 touch and 1440 × 900 desktop, both themes |
| --- | --- | --- |
| L2-010.1 | 12 failures. No plan appeared after a valid submit. | 12 passed for trimmed bounds and retry after an abort. Eight additional integration cases passed for two distinct exercises and denial before a write transaction. Both faults preserve the earlier plan and draft. Retry and reload show exactly two plans. |
| L2-010.2 | Four failures. Focus stayed off the blank goal. An additional check caught a hidden error still describing a valid box in all four cases. | Four passed after linking only current errors. Combined and individual errors preserve input, focus the first invalid control and leave storage empty after reload. |
| L2-010.3 | Eight failures. No plan appeared after correcting and submitting twice. | Eight passed. Reselecting Body scan and submitting twice in one turn produces one item in one plan after reload for both blank and overlong drafts. |
| L2-013.2 | Eight failures. Both actions lacked the browser warning. | Eight passed. Each clean profile showed all four points before the action. Repeat at the first real guided write in 026. |

The implementing-issues and implementing-incrementally skills guided one save flow. Engineering-requirements traced L1-005 and L1-006 to the four criteria. Writing-html-mocks and extracting-design-systems covered the six linked Sento frames, the error state and the guided outline. The updated outline and forms pattern use existing components. Mock and design-system checks passed for 148 states and 63 pages. All 192 contrast pairs passed. Eight affected mocks fit at 360, 390, 768, 1280 and 1440 pixels in both themes. Writing-software-design-documents covered both linked designs. This native browser app has no Angular, build, lint or type-check script. All four criteria use browser tests.

Regression checks passed with `npm test` (3 viewer tests) and `npx playwright test` (168 tests including 139 acceptance cases).

**Blocked through 006.** The reader and practice flow work together on candidate data. The approved content, manifest, signed inventory, detached signature, independent reviewer key and rights evidence required by 004 remain unavailable. Run the [release checks](../detailed-designs/publication/release-material/README.md) on approved inputs, repeat 005 and 006 and rerun the four commands against admitted exercises before closing 013. Human design, editorial and assistive technology sign-off remain separate. No deployment.

## Notes

Parent — [012 — Build and protect a personal routine](012-build-and-protect-a-personal-routine.md). J02 in [journeys](../journeys.md) — Create a personal plan. Block completion on missing prerequisite evidence or an unresolved acceptance failure.

## Save failure on a phone

Below 576 px the form's stacked rows also stacked the save failure, which put
its icon above the message. The alert now keeps them side by side, as the
[editor error mock](../mocks/pages/editor/error.html) does. The L2-021.1 and
L2-021.2 cases check it at each size. The actions still stack for L2-017.2.

## Long exercise names on a narrow phone

At 320 px Compare two moments moves below its checkbox on one line, as the
[editor mock](../mocks/pages/editor/default.html) draws it. It wrapped beside the
checkbox before, which made the list 13 px shorter. The stacked actions hid
this, because the page differed anyway. Each capture of the library and editor
now has a check that undoes the recorded decisions, so nothing else can hide
behind them.
