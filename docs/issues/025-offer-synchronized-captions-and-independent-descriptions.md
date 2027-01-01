# 025 — Offer synchronized captions and independent descriptions

**Status:** Blocked · **Type:** Slice · **Journey:** J09 · **Effort:** 3 days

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

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing and `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated and pushed to `main`

## Verification

**Integrated practice from text (023–025).** On `5fffe5b`, all eight new cases failed because the practice link stayed hidden after the transcript loaded. Run `npx playwright test tests/acceptance/watch-a-lesson.spec.mjs -g 'practice from transcript'`. Both lessons now pass at 390 × 844 touch and 1440 × 900 keyboard in light and dark. Open the text without starting video, collapse it, block playback and reopen the text. The same release-specific link opens Body scan or Take one breath and the learner can return to discovery. This uses the existing transcript mock and practice control. No new component, token or media file was needed.

All 82 combined player cases passed with `npx playwright test tests/acceptance/watch-a-lesson.spec.mjs --fully-parallel --workers=4 --output=../video`. Run `npm run readiness` and `npm test` for regressions. Keep the candidate separate from release evidence.

The three commands above exercise [watch-a-lesson.spec.mjs](../../tests/acceptance/watch-a-lesson.spec.mjs) on both 023 lessons at 390 × 844 touch and 1440 × 900 desktop in both themes. Before 023 arrived, a temporary fixture exposed a missing speaker change, empty transcript and silent return action. All 20 isolated cases passed. The fixture was retired and the tests repeated against d1608c7 before editing its player or clips.

- L2-007.1 failed 16 cases on missing Coach labels and absent track recovery. All 16 passed on the rebuilt clips. The tests follow each active cue during playback, compare its start with the [independent sheet](../videos/alternatives.md), toggle off, on and off again, and retry a failed track without closing the transcript.
- L2-007.2 failed 16 cases at the missing Transcript disclosure. All 16 passed with only MP4 blocked, all five paragraphs selected in order, restored playback and independent text retry while captions stay enabled.
- L2-007.3 failed eight cases on the missing transition sound. Muting the third instruction in temporary copies also failed eight cases on the missing excitement or disappointment line. Restoring the reviewed files passed all eight. Audio-only transcription checked the actions separately. Human confirmation remains open.

Confirmed the Sento playing, transcript, captions unavailable, transcript loading and transcript unavailable frames. Reviewed both themes and the recovery mock. Structure and contrast checks passed for 148 mocks, 63 design pages and 192 pairs. Used implementing-issues, implementing-incrementally, engineering-requirements, writing-html-mocks, extracting-design-systems and writing-software-design-documents. Checked angular-developer applicability. This static reader has no Angular or build command. Used creating-videos with the existing offline eSpeak NG and FFmpeg workflow. Both dry runs, deck checks, slide previews and builds passed. FFprobe confirmed 480 frames per 20-second 1080p clip with AAC and H.264. No browser exemption.

**Regression.** `npm test` passed all three viewer cases. `npx playwright test --output=../sento-025-results --workers=4 --fully-parallel` passed all 462 tests before the 024 handoff arrived, including 40 for this issue. The live player fit both viewports and themes at all five sampled positions. Repeat the same checks with the 024 seek controls and practice handoff integrated. Keep transient Chromium profiles outside the checkout for the privacy audit.

**Outstanding.** 023 still awaits 007 and 009 through 004. Obtain approved sources, rights evidence, signed visual-action transcripts and the independently verified ledger for these exact files. Repeat on admitted media and attach human editorial and assistive technology reviews. J09 earns no completed days before sign-off.

## Notes

Parent — [022 — Learn by video and finish a guided plan](022-learn-by-video-and-finish-a-guided-plan.md). J09 in [journeys](../journeys.md) — Choose a video alternative. Block completion on missing prerequisite evidence or an unresolved acceptance failure.

## Caption line and loading layout

Captions appear on their own line between the picture and the seek bar, as in
the [playing mock](../mocks/pages/video/playing.html?chrome=0), so they cover no
part of the lesson. The text comes from the same caption track. While the video
is paused the line shows the caption for the current position.

The playing mock names the Guide at 1:30 and the
[paused mock](../mocks/pages/video/paused.html?chrome=0) leaves the name out.
L2-007.1 asks for speaker changes, and the Guide also speaks the line before.
So a paused line names its speaker only when the speaker has changed. The first
Guide line and the Coach line keep their names while paused. Playing captions,
the caption track and the transcript always name the speaker. This is a reading
of the criterion, not an owner decision. To show every name while paused,
remove `held` from `app/player.js`.

The L2-007.1 check for the caption line expected the name at 1:31 while paused.
It now expects the mock's text. A new check covers each speaker, paused and
playing, and the name in the track.

Opening the transcript shows only its
[loading message](../mocks/pages/video/transcript-loading.html?chrome=0) until
the text arrives. The summary stays in place for keyboard users.

Until the first frame arrives, an idle player shows the artwork and the
[buffering message](../mocks/pages/video/loading.html?chrome=0). Pause, seek
and captions stay in the focus order and return as soon as a pointer or the
keyboard is in the player. With
text at 200% on a 320 px page the message kept the narrower limit it has over the
picture, so it took three lines where the mock takes two. It now uses the whole
width. The L2-006.2 loading check covers it and first failed in all four cases.
