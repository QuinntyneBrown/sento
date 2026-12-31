# 025 — Offer synchronized captions and independent descriptions

**Status:** Open · **Type:** Slice · **Journey:** J09 · **Effort:** 3 days

## Goal

Toggle captions, hear visual descriptions or read the transcript independently. Review each clip against timed cues and a signed visual-action transcript.

## Dependencies

[023 — Start real paused video on both devices](023-start-real-paused-video-on-both-devices.md)

## Requirements

[L2-007 Equivalent media alternatives](../specs/L2.md#l2-007-equivalent-media-alternatives)

## Design

[Watch a lesson](../detailed-designs/learning/watch-a-lesson/README.md)

- HTML states — [video / playing](../mocks/pages/video/playing.html) · [video / transcript](../mocks/pages/video/transcript.html) · [video / captions-error](../mocks/pages/video/captions-error.html)
- Magic Patterns — [video / playing](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=m8m5tKtZqjvqw7dHfDXQ4X) · [video / transcript](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=dgp9sYTYehqVcntYmWofw3) · [video / captions-error](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=e2bZhDZtQjNHJ6WuNxU2Cj). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`
- Components — [player](../design-system/components/player.html) · [slider](../design-system/components/slider.html)
- Patterns — [content](../design-system/patterns/content.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, LessonPage, PlayerPanel for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially the first speaker change is missing. Block playback and read in sequence, correct the cue and toggle captions during playback.

### L2-007.1

Given each lesson, when captions are enabled, then synchronized text covers all speech, speaker changes and meaningful sounds with cue starts within one second of the corresponding audio and can be turned off again.

Toggle captions twice. Compare active cues with independently timed speech and sound sheet. Review visible synchronization.

`npx playwright test tests/acceptance/watch-a-lesson.spec.mjs -g 'L2-007.1'`

### L2-007.2

Given playback blocked or disabled, when the transcript opens, then selectable text includes all spoken content, relevant sounds and essential visual information in sequence.

Block stream only. Select transcript text and compare ordered paragraphs with annotated script. Restore stream.

`npx playwright test tests/acceptance/watch-a-lesson.spec.mjs -g 'L2-007.2'`

### L2-007.3

Given an instructional visual, when the audio alone is reviewed, then narration or an accessible described track conveys every action required to follow the lesson.

Listen without picture and check each action against storyboard. Reject a missing action and review corrected narration.

`npx playwright test tests/acceptance/watch-a-lesson.spec.mjs -g 'L2-007.3'`

Write each named case first. Confirm red on the missing outcome, fix setup errors or investigate unexpected passes before coding, then make the smallest passing change. Rerun, refactor and record green results and regressions under the [execution contract](implementation-plan.md).

## Definition of done

- [ ] 1. L1/L2 requirements added or updated
- [ ] 2. Journeys updated at start
- [ ] 3. Magic Patterns design confirmed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [ ] 6. Detailed design written
- [ ] 7. Acceptance tests written and failing, then passing and `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated and pushed to `main`

## Notes

Parent — [022 — Learn by video and finish a guided plan](022-learn-by-video-and-finish-a-guided-plan.md). J09 in [journeys](../journeys.md) — Choose a video alternative. Block completion on missing prerequisite evidence or an unresolved acceptance failure.
