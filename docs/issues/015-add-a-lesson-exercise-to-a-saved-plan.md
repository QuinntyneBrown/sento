# 015 — Add a lesson exercise to a saved plan

**Status:** Blocked · **Type:** Slice · **Journey:** J02 · **Effort:** 1 day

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

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing and `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated and pushed to `main`

## Verification

The [integrated practice check](016-count-reverse-and-finish-personal-practice.md#verification) follows the actual article into practice, finishes, then chooses Create new plan. Existing destination, duplicate and retry cases remain in L2-010.4.

Run the L2-010.4 command above against the [plan spec](../../tests/acceptance/manage-a-plan.spec.mjs). Playwright starts the candidate. For manual review start `node tools/candidate.mjs`, save a synthetic plan at [/plans](http://127.0.0.1:4322/plans) with Body scan, then follow Try Compare two moments from [When a pattern repeats](http://127.0.0.1:4322/lesson/patterns).

- **Red.** At `53b0e95` all 20 cases reached E2 without an Add to plan control. With the 013 editor at `7c64015` and a temporary draft-only 014 chooser, all 20 failed on the missing saved destination. Removed the fixture before implementation.
- **Green.** All 20 passed on the running reader and real IndexedDB. A second attempt exposed stale success in four more cases. Clearing it on reopen brought the total to 24 passing cases. Integrating 014 at `300a467` exposed two Add controls after Finish in four cases. Reusing one button before and after Finish restored 24 passes.
- **Coverage.** At 390 × 844 touch and 1440 × 900 desktop in light and dark, the saved draft and P each contain one E2. Reload disables duplicate addition. Another draft starts with E2 checked once. Denial and transaction abort keep P and Q intact and focus Try again. Retry preserves earlier progress. A concurrent identical write succeeds once and a changed goal requires a fresh choice. Escape restores focus. Direct practice retains the 014 path.
- **Design.** Confirmed Add to plan, Already added and New plan in Sento. Checked default, busy, duplicate, failed and preselected mocks in both sizes and themes. The failure mock and dialog pattern now specify retry. The shared tokens and controls suffice. The detailed design covers the transaction and conflict handling.
- **Regression.** The first integrated acceptance run exposed a direct practice regression. Cancel returned to a pinned exercise and opened the lesson chooser on the next attempt. Preserving the entry path restored all 20 cases in `npx playwright test tests/acceptance/practice-a-skill.spec.mjs -g 'L2-005.2'`. The lesson test now also cancels a draft and reopens the chooser. Mock coverage (148), design-system coverage (63) and contrast (192) passed. Run `npm test` and `npx playwright test` for viewer and full regression coverage.
- **Skills.** Used implementing-issues, implementing-incrementally, engineering-requirements, writing-html-mocks, extracting-design-systems and writing-software-design-documents. The candidate serves native JavaScript directly. No Angular, build, type-check or lint script applies. No browser exemptions.

**Blocked through 014.** J02 remains at 0% of three days until prerequisite sign-off. The candidate includes 013 and 014, but 004 lacks approved content, a manifest, signed rights inventory, detached signature and independently trusted reviewer key. Run the [release checks](../detailed-designs/publication/release-material/README.md) with approved inputs, verify 005, 006, 013 and 014, then repeat L2-010.4 on the admitted exercises before closing. Editorial and assistive technology review remain separate. No deployment.

## Notes

Parent — [012 — Build and protect a personal routine](012-build-and-protect-a-personal-routine.md). J02 in [journeys](../journeys.md) — Create a personal plan. Block completion on missing prerequisite evidence or an unresolved acceptance failure.

## Current section behind the dialog

The [add dialog mocks](../mocks/dialogs/add/default.html) mark My plans as the
current section, because the dialog works on saved plans. The app now does so
while the dialog is open and returns to Explore when it closes. L2-010.4
checks both.
