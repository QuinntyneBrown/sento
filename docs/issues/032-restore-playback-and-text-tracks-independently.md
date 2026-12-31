# 032 — Restore playback and text tracks independently

**Status:** Open · **Type:** Slice · **Journey:** J19 · **Effort:** 2 days

## Goal

Read the transcript or retry playback, captions or transcript downloads. Interrupt each resource separately after step one.

## Dependencies

[028 — Resume, review and reopen completed steps](028-resume-review-and-reopen-completed-steps.md)

## Requirements

[L2-020 Missing and unreachable resources](../specs/L2.md#l2-020-missing-and-unreachable-resources)

## Design

[Retry an action](../detailed-designs/recovery/retry-an-action/README.md)

- HTML states — [video / error](../mocks/pages/video/error.html) · [video / captions-error](../mocks/pages/video/captions-error.html) · [video / transcript-error](../mocks/pages/video/transcript-error.html) · [video / restored](../mocks/pages/video/restored.html)
- Magic Patterns — [video / error](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=m5Eqv8d2d8oafVzaiSKpTV) · [video / captions-error](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=e2bZhDZtQjNHJ6WuNxU2Cj) · [video / transcript-error](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=atsvY5QSmuVk1UtsBzXCKx) · [video / restored](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=ovsrykw54tKtGMtSW4E4rE). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`
- Components — [player](../design-system/components/player.html) · [slider](../design-system/components/slider.html)
- Patterns — [content](../design-system/patterns/content.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, LessonPage, PlayerPanel for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially retry resets the count. Use the available alternative, restore only the failed URL and resume in place with the original count.

### L2-020.3

Given media failure, when playback cannot start, then a message offers the transcript and retry and successful retry restores playback without leaving the lesson.

Fail first video request. Read transcript, restore route and retry in place. Check advancing time.

`npx playwright test tests/acceptance/retry-an-action.spec.mjs -g 'L2-020.3'`

### L2-020.4

Given an unavailable transcript or caption track, when requested, then the affected alternative is identified and retry after restoration works without clearing progress.

Fail each text file independently after one G check. Restore and retry. Check cue or paragraph and retained count.

`npx playwright test tests/acceptance/retry-an-action.spec.mjs -g 'L2-020.4'`

Write each named case first. Confirm red on the missing outcome, fix setup errors or investigate unexpected passes before coding, then make the smallest passing change. Rerun, refactor and record green results and regressions under the [execution contract](implementation-plan.md).

## Definition of done

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [ ] 3. Magic Patterns design confirmed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing and `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated and pushed to `main`

## Verification

On `7698dda` the new 390 light case failed because playback offered no direct transcript action and text retries lacked restoration notices. The criterion commands above pass across both themes and sizes on the synthetic candidate. Both guided videos recover one resource in place with unchanged outline counts.

Regression commands are `npm run readiness` (including the full implemented acceptance suite) and `npm test`. Existing components and tokens cover this interaction, so step 5 needs no new primitives. Keep steps 3–4 and closure open for independent frame and mock review, admitted content with rights and editorial evidence, assistive technology and real devices. No release or journey credit.

## Notes

Parent — [022 — Learn by video and finish a guided plan](022-learn-by-video-and-finish-a-guided-plan.md). J19 in [journeys](../journeys.md) — Recover interrupted media. Block completion on missing prerequisite evidence or an unresolved acceptance failure.
