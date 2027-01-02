# 054 — Replace every lesson with sourced material

**Status:** Completed · **Type:** Slice · **Journey:** J03 · **Effort:** 2 days

## Goal

Every lesson, exercise and guided plan in the personal edition comes from public teaching by named experts and shows where it came from.

## Dependencies

[053 — Watch expert videos in Sento](053-watch-expert-videos-in-sento.md)

## Requirements

[L2-026](../specs/L2.md#l2-026-sourced-expert-library) — criteria 1, 2, 5.

## Design

[Expert library](../detailed-designs/learning/expert-library/README.md) · [Article mock](../mocks/pages/article/default.html)

## Acceptance tests

### L2-026.1

`npx playwright test tests/acceptance/expert-library.spec.mjs -g 'L2-026.1'`

### L2-026.2

`npx playwright test tests/acceptance/expert-library.spec.mjs -g 'L2-026.2'`

### L2-026.5

`npx playwright test tests/acceptance/expert-library.spec.mjs -g 'L2-026.5'`

## Definition of done

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design — N/A, existing cards, buttons, panels and the player stage are reused
- [x] 4. HTML mocks — N/A, the article and exercise screens gain one existing panel
- [x] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Verification

`npm run library:check` audits every source and reference. The tests first failed because no library existed. Synthetic lessons remain under `tests/candidate` as test fixtures only.

The Learn card on home read "10 plans" where the [home mock](../mocks/pages/home/default.html) gives
each starting card its minutes. It now shows the first plan's time, as the mock does. An L2-026.5 case
checks all three cards against the catalogue at 390 and 1440 px in each theme. It failed in all four before the change.

Real names are longer than the ones in the mocks, which broke three layouts on phones and wide screens:

- A long step or exercise name pushed its minutes or Review link onto a line below. It now wraps beside them,
  from the start of the line. A finished step's name was still centred at first, because a hidden tick comes before it.
- A long exercise name in the plan editor fell below its checkbox. It now wraps beside it.
- Guided plans that share a row had different heights when one title took two lines. They now line up.

Two L2-026.5 cases check every plan, a finished step, the longest saved exercise and the editor. They failed before
the change. Where a page is too narrow for both, the line still wraps as the mocks do, so the preview edition
looks the same as before.
