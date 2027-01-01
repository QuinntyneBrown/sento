# 017 — Reopen and revise one of two similar plans

**Status:** Blocked · **Type:** Slice · **Journey:** J06 · **Effort:** 2 days

## Goal

Change goals or exercises while keeping progress on retained activities. Restart with equal goals and edit only P.

## Dependencies

[016 — Count, reverse and finish personal practice](016-count-reverse-and-finish-personal-practice.md)

## Requirements

[L2-012 Revisit and revise](../specs/L2.md#l2-012-revisit-and-revise)

## Design

[Manage a plan](../detailed-designs/practice/manage-a-plan/README.md)

- HTML states — [plans / long](../mocks/pages/plans/long.html) · [editor / edit](../mocks/pages/editor/edit.html) · [editor / invalid-edit](../mocks/pages/editor/invalid-edit.html) · [progress / updated](../mocks/notifications/progress/updated.html)
- Magic Patterns — [plans / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=x2Er6hbjjTUXPR3sBMMKBb) · [editor / edit](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=uq6iYgm9y1ME37tFoyQnGV) · [editor / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=kpsBUynsK9D8mTcRpEnJhB) · [progress / updated](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=k5bzeHKeSES59wqBzsZte3). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`, `--color-danger-fg`, `--space-4`, `--color-success-fg`
- Components — [card](../design-system/components/card.html) · [empty-state](../design-system/components/empty-state.html) · [form-field](../design-system/components/form-field.html) · [textarea](../design-system/components/textarea.html) · [checkbox](../design-system/components/checkbox.html) · [toast](../design-system/components/toast.html)
- Patterns — [empty-error](../design-system/patterns/empty-error.html) · [forms](../design-system/patterns/forms.html) · [notifications](../design-system/patterns/notifications.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, PlansPage, PlanEditor, StatusNotice for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially replacing E2 loses the retained check. Cancel an invalid empty edit, retry with E3 and verify both plans after restart.

### L2-012.1

Given two plans with identical goals, when the browser restarts with storage intact, then both are separately selectable and each shows its own exercise states.

Create P and Q with equal titles and different checks. Restart and open each by list position.

`npx playwright test tests/acceptance/manage-a-plan.spec.mjs -g 'L2-012.1'`

### L2-012.2

Given a plan with one completed and one unfinished item, when the unfinished item is replaced and the goal edited, then the retained item stays complete, the replacement starts incomplete and the new goal survives reload.

Edit P retaining done E1 and replacing E2 with E3. Reload and compare title and checkboxes.

`npx playwright test tests/acceptance/manage-a-plan.spec.mjs -g 'L2-012.2'`

### L2-012.3

Given an edit removing the last item, when save is attempted, then the minimum selection error appears and cancelling restores the saved plan unchanged.

Remove sole E1, save then cancel. Reopen P and compare with original.

`npx playwright test tests/acceptance/manage-a-plan.spec.mjs -g 'L2-012.3'`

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

A failed edit keeps its retained checks and retry when another tab deletes a different plan. See the [cross-tab regression](012-build-and-protect-a-personal-routine.md#cross-tab-recovery) for commands and baseline failures.

The commands above run `tests/acceptance/manage-a-plan.spec.mjs` against the static candidate at 390 × 844 touch and 1440 × 900 desktop in light and dark themes. All personal data is synthetic. The page objects use real plan creation. The 016 controls set opposite checks on the two plans before closing the browser.

| Criterion | Observed failure | Passing rerun |
| --- | --- | --- |
| L2-012.1 | After Chromium restarted with the same profile, both goals showed 50% but Open plan 1 was missing. | Four passed. Each numbered action shows the correct pair of opposite checks. |
| L2-012.2 | Edit plan was absent. Once editing worked, Body scan was unchecked after replacing Switch seats and reloading. | Eight passed. Cancel an empty edit, replace Switch seats with Compare two moments, deny the transaction, deny the replacement, abort after writing and verify both originals in a second tab. Retry saves only P. Its new goal, retained check and unfinished addition survive reload and restart. A stale tab cannot overwrite a newer edit. |
| L2-012.3 | No Edit plan action on the single-item card. | Four passed. Saving an empty selection focuses the linked error. Cancel restores focus to the saved goal. Reopening shows the original title and sole completed exercise. |

The implementing-issues and implementing-incrementally skills guided this flow. Engineering-requirements linked L1-005 and L2-012. Writing-html-mocks and extracting-design-systems covered the My plans, Edit plan, New plan and Saved changes frames on the Sento canvas. The four linked states fit both themes at 360, 390, 768, 1280 and 1440 pixels. The forms pattern uses existing components. Checks covered 148 mocks, 63 design pages and 192 contrast pairs. Writing-software-design-documents covered the plan design and its transaction boundary. The candidate uses native browser modules. Angular-developer and a build step do not apply. All three criteria have browser coverage.

Before integration with 015, regression checks passed with `npm test` (3 viewer tests) and `npx playwright test` (204 tests including all implemented acceptance cases). The integrated suite also runs the lesson chooser and exercises its shared transaction helper.

**Remaining checks.** The dependency chain through 013 and 006 also awaits approved exercises. Follow 004 to verify the approved files, manifest, signed inventory and reviewer key before repeating on admitted content. J06 remains at 0% of two days pending prerequisite evidence. Human design and accessibility review remain separate.

## Notes

Parent — [012 — Build and protect a personal routine](012-build-and-protect-a-personal-routine.md). J06 in [journeys](../journeys.md) — Revise a saved plan. Block completion on missing prerequisite evidence or an unresolved acceptance failure.

## My plans layout parity

My plans, the editor and an open plan now follow their separate HTML mocks
instead of sharing one long page. The list numbers each personal plan beside
guided progress. Opening a plan, saving a draft or adding an exercise moves to
that plan and announces the outcome once. Back returns to the list.

Personal data stays out of the address. Only a UUID key may appear, and an
unknown key still shows the same unavailable message. The editor keeps its
single-column actions below 576 px for L2-017.2, where the mock keeps Save and
Cancel side by side. Checkboxes keep the stronger outline from 042.

## Long lists and shared profiles

Up to 12 plans show together. A longer list follows the
[long list mock](../mocks/pages/plans/long.html?chrome=0) and opens two at a
time, with the range in the heading. Back from a plan returns to the same page.
Unreadable records and guided plans stay on the first page. Two per page comes
from the mock's sample. Confirm it with the owner, because 120 plans need 60
pages.

A plan opened from its own address skips the list that explains who can see it,
so it shows the [shared profile notice](../mocks/notifications/progress/warning.html?chrome=0)
until the next change. The In progress label yields to any message on the page
and stays in the accessible text.

Guided outlines explain browser storage before the first save in a profile, as
L2-013.2 asks. Later outlines omit the notice, as in the
[second outline mock](../mocks/pages/outline/empathy.html?chrome=0). The plan
editor always shows it.

Progress bars use the design system's track, and checkboxes use the browser's
border. The L2-019.1 check reads that border from the painted pixels.

Reloading an open plan keeps its number, as in the
[loading mock](../mocks/pages/plan/loading.html). A goal over 100 characters
drops the visible state from the label, as in the
[long goal mock](../mocks/pages/plan/edge.html). Its progress line still shows
the count, and assistive technology still reads the state.

An open plan that is deleted elsewhere, and its address afterwards, underline the
way back, as in [plan / error](../mocks/pages/plan/error.html). An address that
never opened a plan in this browser keeps the plain button from
[plans / error](../mocks/pages/plans/error.html). Both show the same message, so
neither reveals more. The
[private link tests](../../tests/acceptance/control-personal-data.spec.mjs) cover
both.

Below 576 px an unfinished plan leaves In progress to its progress line, as in
[plan / mobile](../mocks/pages/plan/mobile.html). Wider screens show it, as in
[plan / default](../mocks/pages/plan/default.html). Assistive technology reads the
state at every width. Complete always shows, as in
[plan / success](../mocks/pages/plan/success.html).
