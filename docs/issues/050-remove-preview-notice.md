# 050 — Remove the local preview notice

**Status:** Completed · **Type:** Slice · **Journey:** J28 · **Effort:** 1 day

## Goal

Show local pages without the release-status notice or a gap where it used to be.

## Dependencies

[049 — Deploy the latest build locally](049-deploy-locally.md)

## Requirements

[L2-024.5](../specs/L2.md#l2-024-journey-regression-tests) — Omit the preview notice while preserving media attribution and video spacing.

## Design

[Local deployment](../detailed-designs/verification/verify-journeys/README.md#local-deployment) · [Screen references](../designs.md) · [Pause mock](../mocks/pages/video/pause.html)

## Definition of done

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Design system — N/A, only server markup and app-specific CSS changed
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

This supersedes the preview spacing described in [023](023-start-real-paused-video-on-both-devices.md#responsive-preview-disclosure). Release approval remains separate.

### L2-024.5

`npx playwright test tests/acceptance/release-material.spec.mjs -g 'L2-024.5'`

## Verification

The first mobile article check found one notice where none was expected.
All eight cases then passed at 390 and 1440 px in light and dark themes,
including media attribution, video spacing and the practice handoff.
Neither the Sento Magic Patterns project nor its HTML mocks contain this notice.
The deployment test compares the home response with the checkout HTML.

`ee74741` later put the notice back on credits opened from a video. It is now
removed there too. The check first found one notice on each width and theme where
none was expected, then all eight cases passed.
