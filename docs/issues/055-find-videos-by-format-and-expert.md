# 055 — Find videos by format and expert

**Status:** Completed · **Type:** Slice · **Journey:** J09 · **Effort:** 1 day

## Goal

Learners narrow the library to videos or to one person, newest first, and return to the same card.

## Dependencies

[054 — Replace every lesson with sourced material](054-replace-every-lesson-with-sourced-material.md)

## Requirements

[L2-026](../specs/L2.md#l2-026-sourced-expert-library) — criteria 4.

## Design

[Expert library](../detailed-designs/learning/expert-library/README.md) · [Library mock](../mocks/pages/watch/library.html)

## Acceptance tests

### L2-026.4

`npx playwright test tests/acceptance/expert-library.spec.mjs -g 'L2-026.4'`

## Definition of done

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design — N/A, existing cards, buttons, panels and the player stage are reused
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Verification

The tests first failed because neither filter existed. Existing topic and search checks still pass.

When a refresh failed, the Expert menu was drawn over the page title, and at 390 px it ran past
the edge. The format buttons vanished. A rule that hides the result count after a failure also
caught the row of filters, which has the same class. It now names the results row, so the filters
stay where they were.

Choosing a format or an expert while the library reloaded also drew the old cards under
"Loading lessons…". The choice is now kept and used when the list arrives, including after
Try again. An L2-026.4 case checks both at 390 and 1440 px in each theme. It failed in all four before the change.
