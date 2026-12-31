# 014 — Skip reflection and carry practice into a draft

**Status:** Blocked · **Type:** Slice · **Journey:** J03 · **Effort:** 1 day

## Goal

Follow an exercise independently, reflect privately or add it to a plan. Decline the prompt and open a draft.

## Dependencies

[013 — Save a validated goal with distinct exercises](013-save-a-validated-goal-with-distinct-exercises.md)

## Requirements

[L2-005 Practical exercises](../specs/L2.md#l2-005-practical-exercises)

## Design

[Practice a skill](../detailed-designs/learning/practice-a-skill/README.md)

- HTML states — [exercise / success](../mocks/pages/exercise/success.html) · [editor / preselected](../mocks/pages/editor/preselected.html)
- Magic Patterns — [exercise / success](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=iVCogiAMtXEYSR5u3fzerc) · [editor / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=kpsBUynsK9D8mTcRpEnJhB). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`, `--color-danger-fg`, `--space-4`
- Components — [list](../design-system/components/list.html) · [button](../design-system/components/button.html) · [form-field](../design-system/components/form-field.html) · [textarea](../design-system/components/textarea.html) · [checkbox](../design-system/components/checkbox.html)
- Patterns — [content](../design-system/patterns/content.html) · [forms](../design-system/patterns/forms.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, ExercisePage, PlanEditor for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially the exercise is unselected. Cancel without creating a plan, repeat and save the preselected activity.

### L2-005.2

Given a learner declining reflection, when they finish the actions, then they can continue without entering personal information and can choose to add the exercise to a personal plan.

ExercisePage skips prompt and invokes Add. Check preselected exercise in PlanEditor.

`npx playwright test tests/acceptance/practice-a-skill.spec.mjs -g 'L2-005.2'`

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

The [integrated practice check](016-count-reverse-and-finish-personal-practice.md#verification) returns from a saved exercise through My plans after Finish without writing. Only an explicit checkbox change records progress.

L1-002 → L2-005.2. Run the command above against the loopback candidate. The [spec](../../tests/acceptance/practice-a-skill.spec.mjs) uses ExercisePage and PlanEditor with the shared AppShell and RecoveryPanel. No browser exemptions apply.

- Red at `30f2e22` — all 20 cases finished privately but found no Add to plan link. After integrating `53b0e95`, correcting a missing release query on the template link opened a blank editor. With only the release supplied, the same command with `--max-failures=1` reported Body scan unchecked.
- Green — passing the exercise ID checked exactly the practiced activity. All 20 cases passed across five exercises, 390 × 844 touch and 1440 × 900 desktop, light and dark. Cancel left no plan. A fresh draft retained no discarded goal. Each explicit save started at zero. After integrating `20fe9c0`, the expanded cases check denial and abort separately, preserve prior IndexedDB records, retry once per fault and follow Explore more.
- Design — Magic Patterns lists Private pause and New plan at the linked IDs. The checked editor derives from New plan. The success, preselected and error mocks fit five widths in both themes. The [forms pattern](../design-system/patterns/forms.html) covers the transition with existing tokens and controls.
- Skills — implementing-issues, implementing-incrementally, engineering-requirements, writing-html-mocks, extracting-design-systems and writing-software-design-documents. Native HTML, CSS and JavaScript have no Angular, build, lint or type-check command.

**Integration with 013.** At `7c64015` the shared editor replaced the temporary peer. The first integrated run with `--max-failures=1` showed Body scan unchecked. Passing the validated activity to the editor fixed all 20 cases. The tests also check a missing action during the handoff, retry, successful reload with no preselection and the unchanged earlier plans after each write fault. The isolated suite passed 148 tests before integration. The integrated regression commands are `npm test` and `npx playwright test`.

**Blocked through 013 and 006.** J03 remains at 0% of two days pending approved content. Issue 004 requires the approved files, manifest, restricted inventory, detached signature and trusted reviewer key. Run the [release checks](../detailed-designs/publication/release-material/README.md) on those inputs, verify 005, 006 and 013, then repeat the command above against the admitted exercises before closing. No deployment or editorial approval is implied.

## Notes

Parent — [012 — Build and protect a personal routine](012-build-and-protect-a-personal-routine.md). J03 in [journeys](../journeys.md) — Practice an emotional skill. Block completion on missing prerequisite evidence or an unresolved acceptance failure.
