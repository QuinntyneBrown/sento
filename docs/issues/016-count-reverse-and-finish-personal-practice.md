# 016 — Count, reverse and finish personal practice

**Status:** Blocked · **Type:** Slice · **Journey:** J04 · **Effort:** 2 days

## Goal

Check or uncheck exercises, review progress and start another plan. Toggle E1 twice in P while Q stays untouched.

## Dependencies

[013 — Save a validated goal with distinct exercises](013-save-a-validated-goal-with-distinct-exercises.md)

## Requirements

[L2-011 Progress accounting](../specs/L2.md#l2-011-progress-accounting)

## Design

[Manage a plan](../detailed-designs/practice/manage-a-plan/README.md)

- HTML states — [plan / default](../mocks/pages/plan/default.html) · [plan / success](../mocks/pages/plan/success.html) · [progress / success](../mocks/notifications/progress/success.html)
- Magic Patterns — [plan / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=emRabikdBkChQNXCjaCXqK) · [plan / success](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=oPmiqiALJvuLFngtWr2UT4) · [progress / success](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=nPyoUFLu9LYGhgYgUR7vLn). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`, `--color-success-fg`
- Components — [progress-bar](../design-system/components/progress-bar.html) · [checkbox](../design-system/components/checkbox.html) · [toast](../design-system/components/toast.html)
- Patterns — [feedback](../design-system/patterns/feedback.html) · [notifications](../design-system/patterns/notifications.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, PersonalPlanPage, StatusNotice for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially the count doubles. Reject a stale change, refresh and uncheck the last item, then complete again and start another plan.

### L2-011.1

Given three exercises, when one is marked done twice, then progress reads 1 of 3 and 33 percent using nearest whole percent.

Set E1 true twice in P with E1–E3. Check count and percentage together.

`npx playwright test tests/acceptance/manage-a-plan.spec.mjs -g 'L2-011.1'`

### L2-011.2

Given all three done, when the last is unchecked, then completion clears and progress reads 2 of 3 and 67 percent after reload.

Uncheck E3 from full P and reload. Check incomplete badge and rounded summary.

`npx playwright test tests/acceptance/manage-a-plan.spec.mjs -g 'L2-011.2'`

### L2-011.3

Given the last outstanding exercise, when marked done, then the plan shows 100 percent, review and create-another actions and other plans remain unchanged.

Finish P with Q open in another view. Check both completion actions and unchanged Q.

`npx playwright test tests/acceptance/manage-a-plan.spec.mjs -g 'L2-011.3'`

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

Run `npx playwright test tests/acceptance/manage-a-plan.spec.mjs -g 'practice from a saved'`. All four L2-011.2 variants failed before integration because the unfinished plan had no practice link. All four passed with linked exercise titles and My plans in the reader header. The test creates a two-exercise plan from the lesson chooser, reloads, checks one exercise, opens the other and reloads practice. Finish without writing leaves the second exercise unchecked. Explicit completion survives a trip through the reader, and undo survives another reload. The practice URL contains only the public exercise path.

Run the three commands above. The [browser spec](../../tests/acceptance/manage-a-plan.spec.mjs) creates synthetic P and Q through the 013 editor on `/plans`. Both select Body scan, Compare two moments and Take one breath. The [page objects](../../tests/acceptance/plan-editor.mjs) extend AppShell and reuse its RecoveryPanel. PersonalPlanPage scopes each StatusNotice to one saved card. All cases run at 390 × 844 touch and 1440 × 900 desktop in light and dark. No browser exemptions apply.

| Criterion | Observed red | Green |
|---|---|---|
| L2-011.1 | Four duplicate and four denial cases lacked a saved checkbox. The predicted double count could not occur on the read-only list. | Eight passed. Two views submit true from the same initial state. Reload shows 1 of 3 and 33%. Reversing E1 restores zero. Denial keeps the saved record visible in another tab and retry commits once. |
| L2-011.2 | Four missing incomplete badges and four stale writes offering retry instead of refresh. | Twelve passed including four added abort regressions. Refresh recovers the completed snapshot. Unchecking E3 leaves 2 of 3 and 67% after reload. Aborting after put preserves both records until retry. |
| L2-011.3 | Four missing review links at 100%. | Four passed. Both actions disappear on reversal and return after rechecking. Review opens Body scan. Create another focuses the draft and saving R leaves Q identical. |

Implementing-issues and implementing-incrementally guided one progress flow. Engineering-requirements traced L1-005 to L2-011. Writing-software-design-documents covered the saved card, transaction and recovery contract. Writing-html-mocks and extracting-design-systems covered the Progress, Plan complete, Progress undone, Plan created and Update failed frames, [undo](../mocks/notifications/progress/updated.html), [failed write](../mocks/notifications/progress/danger.html), badges and labelled progress bar. Checks passed for 148 mocks, 63 design pages, 192 contrast pairs and 20 layout combinations. This native browser candidate has no Angular, build, type-check or lint command.

Regression checks passed on the integrated candidate with `npm test` (3 viewer tests) and `npx playwright test` (236 tests after integrating 015, including 24 progress cases). After integrating the numbered Open plan controls from 017, all 40 progress and revision cases passed together. The restart and edit tests now check exercises through the UI instead of seeding flags. Repeat the full suite before publication.

**Blocked through 013.** The candidate editor is integrated. Approved exercises remain outstanding through 006 and 004. Obtain the approved files, manifest, signed rights inventory, detached signature and independent reviewer key. Verify admission under 004, repeat 005, 006 and 013, then repeat these commands with admitted exercises before closing J04. Human design and assistive technology review remain separate. No deployment.

## Notes

Parent — [012 — Build and protect a personal routine](012-build-and-protect-a-personal-routine.md). J04 in [journeys](../journeys.md) — Track personal progress. Block completion on missing prerequisite evidence or an unresolved acceptance failure.
