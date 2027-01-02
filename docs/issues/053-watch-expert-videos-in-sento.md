# 053 — Watch expert videos in Sento

**Status:** Completed · **Type:** Slice · **Journey:** J04 · **Effort:** 2 days

## Goal

Learners watch YouTube videos from real experts inside a lesson, jump to the moment an idea is explained and keep the key ideas when YouTube is out of reach.

## Dependencies

None

## Requirements

[L2-026](../specs/L2.md#l2-026-sourced-expert-library) — criteria 3, 6.

## Design

[Expert library](../detailed-designs/learning/expert-library/README.md) · [Watch mock](../mocks/pages/watch/default.html)

## Acceptance tests

### L2-026.3

`npx playwright test tests/acceptance/expert-library.spec.mjs -g 'L2-026.3'`

### L2-026.6

`npx playwright test tests/acceptance/expert-library.spec.mjs -g 'L2-026.6'`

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

The tests first failed because the library and player did not exist. They pass at 390 and 1440 px in light and dark themes with YouTube stubbed at the network.

Starting a video with a pointer left a focus ring around the player while it played, which the
[playing mock](../mocks/pages/watch/playing.html) doesn't show. The ring now appears only when the keyboard
starts the video or focus comes back to it. Chromium draws no ring of ours when someone tabs into the
player, and YouTube's own controls show theirs. An L2-026.3 case checks it, and failed in all four
width and theme cases before the change.

Safari and Firefox showed no ring at all when the keyboard started a video, because their
`:focus-within` doesn't match around a focused frame. [L2-018.1](../specs/L2.md#l2-018-keyboard-and-assistive-technology)
asks for visible focus. The player now notes how it was started and draws the ring from that until
focus leaves it. All three engines then gave the same result when started by pointer, by keyboard
and from a key idea. The suite only runs Chromium, so a second L2-026.3 case leaves out the
`:focus-within` rules to stand in for the others. It failed in all four cases before the change.
