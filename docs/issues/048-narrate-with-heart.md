# 048 — Narrate every video with Kokoro Heart

**Status:** Completed · **Type:** Slice · **Journey:** J04 · **Effort:** 1 day

## Goal

Learners hear one warm, consistent voice throughout every video, including the transition from Guide to Coach.

## Dependencies

[023 candidate videos](023-start-real-paused-video-on-both-devices.md)

## Requirements

[L2-006.4](../specs/L2.md#l2-006-real-playback) — Verify every spoken cue uses Heart and fits before the next cue.

## Design

[Watch a lesson](../detailed-designs/learning/watch-a-lesson/README.md#narration)

## Acceptance tests

### L2-006.4

Compare all eight decoded cues with fresh Heart output using `python tests/acceptance/narration.py` in the [video environment](../videos/README.md). Verify the browser receives the matching MP4 bytes and audible cues on both devices.

`npx playwright test tests/acceptance/watch-a-lesson.spec.mjs -g 'L2-006.4'`

## Verification

The original generator failed the voice check on Focus. After synthesis, all eight decoded speech windows correlated above 0.98 with the new reference. See the [sound sheet](../videos/alternatives.md) for timing and file hashes.

The clips from [023](023-start-real-paused-video-on-both-devices.md#three-minute-clips)
replaced that pair. Heart also reads their scene description. All eight decoded
speech windows correlated above 0.99 with fresh output.

## Definition of done

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI) — N/A, audio only
- [x] 4. HTML mocks match the design (UI) — N/A, audio only
- [x] 5. Design system updated (UI) — N/A, audio only
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

Use the Hugging Face Hub API at build time. Candidate publication remains subject to issue 004.
