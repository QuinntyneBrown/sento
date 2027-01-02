# 041 — Retain drafts across rotation and text enlargement

**Status:** Open · **Type:** Slice · **Journey:** J15 · **Effort:** 2 days

## Goal

Rotate a device or enlarge text without losing draft selections. Sweep every manifest state and both themes.

## Dependencies

[040 — Operate every view by keyboard and screen reader](040-operate-every-view-by-keyboard-and-screen-reader.md)

## Requirements

[L2-017 Responsive layouts](../specs/L2.md#l2-017-responsive-layouts)

## Design

[Operate each view](../detailed-designs/access/operate-each-view/README.md)

- HTML states — [editor / mobile](../mocks/pages/editor/mobile.html) · [library / long](../mocks/pages/library/long.html) · [video / mobile](../mocks/pages/video/mobile.html) · [delete / mobile](../mocks/dialogs/delete/mobile.html)
- Magic Patterns — [editor / mobile](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=msP6uGc5ULPJwLDzHavAW2) · [library / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=g2jPmEyc41eLXj3HJZGpzP) · [video / mobile](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=x4TRNkZAvQ8bfYghFmLzD4) · [delete / mobile](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=hiaLSUfSBPpyFwAME2mDTa). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`, `--color-danger-fg`, `--space-4`
- Components — [form-field](../design-system/components/form-field.html) · [textarea](../design-system/components/textarea.html) · [checkbox](../design-system/components/checkbox.html) · [card](../design-system/components/card.html) · [chip](../design-system/components/chip.html) · [text-field](../design-system/components/text-field.html) · [player](../design-system/components/player.html) · [slider](../design-system/components/slider.html) · [dialog](../design-system/components/dialog.html) · [button](../design-system/components/button.html)
- Patterns — [forms](../design-system/patterns/forms.html) · [navigation](../design-system/patterns/navigation.html) · [content](../design-system/patterns/content.html) · [dialogs](../design-system/patterns/dialogs.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, PlanEditor, DiscoveryPage, Card, LessonPage, PlayerPanel, ConfirmDialog, HomePage, ExercisePage, OutlinePage, PlansPage, PersonalPlanPage for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially zoom hides Cancel. Rotate back and submit the preserved draft, then repeat with cancellation and confirm no write.

### L2-017.1

Given widths of 320, 575, 576, 767, 768, 991, 992, 1199, 1200 and 1440 CSS pixels, when each state renders, then no content overlaps, clips or requires page-level horizontal scrolling and every action remains reachable.

Sweep state catalogue at all widths. Compare root bounds, control hit tests and reviewed screenshots including overlays.

`npx playwright test tests/acceptance/operate-each-view.spec.mjs -g 'L2-017.1'`

### L2-017.2

Given widths below 576 pixels, when viewing lists and forms, then content stacks in a single column and media fits the available width.

Check 320 and 575 layouts for monotonic row positions and contained player edges.

`npx playwright test tests/acceptance/operate-each-view.spec.mjs -g 'L2-017.2'`

### L2-017.3

Given an unfinished draft, when rotating the device or enlarging text to 200 percent, then values, selection and access to submit and cancel remain intact.

Fill draft with long goal and E1. Rotate and zoom text, then exercise submit and cancel in separate runs.

`npx playwright test tests/acceptance/operate-each-view.spec.mjs -g 'L2-017.3'`

Write each named case first. Confirm red on the missing outcome, fix setup errors or investigate unexpected passes before coding, then make the smallest passing change. Rerun, refactor and record green results and regressions under the [execution contract](implementation-plan.md).

## Definition of done

- [ ] 1. L1/L2 requirements added or updated
- [ ] 2. Journeys updated at start
- [ ] 3. Magic Patterns design confirmed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [ ] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing and `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated and pushed to `main`

## Notes

Parent — [034 — Operate and review the release safely](034-operate-and-review-the-release-safely.md). J15 in [journeys](../journeys.md) — Switch screen sizes. Block completion on missing prerequisite evidence or an unresolved acceptance failure.

## Verification

The original mounted draft survived rotation. At 575px and 200% text its actions still shared a row. Search also failed the stacking check and a wrapped long goal missed the center hit test from 767px. The mapped cases now check these fixes, both save and cancel against IndexedDB, and scrolled hit points across the ten widths on learner, dialog, recovery and operator views. The separate mock test checks all 148 manifest states at the ten widths plus 360 and 1280 in both themes.

Run the mapped cases, `npx playwright test tests/mocks.spec.mjs -g L2-017`, `npm run readiness` and `npm test`. Keep 040 sign-off, independent design and screenshot comparisons, physical rotation, OS text scaling and software keyboard checks pending. Existing mocks and tokens supply the design inputs.

## Wrapped actions

At 200% text a long action link wraps on a phone. Its lines now stay centred, as
they do on the buttons in the mocks. An L2-017.3 case measures each wrapped line
at 320 px. The header now takes its full enlarged height too, as issue 047 records.

## Refresh results with enlarged text

Refresh waits beside Clear all in the library until a pointer or the keyboard reaches it.
On a phone with enlarged text Clear all wraps to the start of its line. Refresh was placed
to its left, so it took focus outside the page: 74 px past the edge at 320 px and 200% text,
where it could not be clicked. The same happened from 150% at 320 px and from 175% at 390 px.

Refresh now stays at the end of the line above when Clear all wraps, if the count leaves room.
Elsewhere it keeps its place beside Clear all. It takes no space of its own, so the count and
Clear all stay where the mocks put them.

It was still drawn over the count wherever the two nearly filled a line. With 14 results that
began at 320 px and 125% text. With "1–14 of 914 results" it happened at normal text size from
352 to 400 px. An earlier note here said that a long count stayed clear of it, which only held
at 320 px and 200%. The page now measures the space beside the count. Where there is too little,
Refresh comes after Clear all, on the same line if it fits there and otherwise on a line of its
own. It takes that space only while a pointer or the keyboard holds it, so the lessons move down
then and the resting page is unchanged. Clear all never moves.

Measured at 132 widths from 320 to 1440 px, five text sizes, counts of 14, 100 and 914, and by
pointer and keyboard, the button and its focus ring touched something in 740 of 3,960 cases
before this change and in none after it. The first version read where Clear all stood, which
differs while Refresh shows. Widening the page then, from 360 to 376 px at 125% text for example,
left Clear all about 65 px out of place. Widths alone now decide it, and the same cases pass with the
page growing or shrinking and with Refresh showing throughout.

One L2-017.3 case reaches it from the keyboard at 320, 390 and 768 px, then uses it by pointer
and keyboard. Two more check it against counts of 14 and 914 at seven widths and five text sizes, and one
widens the page while it shows.

Refresh is still painted after Clear all. Without that, showing it while the pointer was on
Clear all shifted the smoothing of that button's edge by 2 of 255 levels at 320 px.

## Text between 100% and 200%

Full pages had only been compared with the mocks at 100% and 200% text. Every view was then
compared at 125, 150 and 175%, which found two more differences.

- The seek track of every player sat half a pixel off its mock at 125 and 175%. Its hit area is
  55 and 77 px tall there, and it is centred on a slot of 24 px. Its height now rounds up to an even number.
- The words "Saved in this browser only" in the plan editor sat a part of a pixel off the mock at
  some widths, 98 or 172 px in all. The space after the lock was separate from the words, so the
  browser placed each on its own. They are now one piece of text, as in the mock.

L2-017.3 cases check both. Each first failed in all four cases.
