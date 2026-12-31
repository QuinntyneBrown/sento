# 022 — Learn by video and finish a guided plan

**Status:** Open · **Type:** Epic · **Journey:** n/a · **Effort:** 19 days

## Goal

A learner can use either media or text, complete a sequence and resume after interruption.

## Dependencies

[007 — Show credits where permission requires them](007-show-credits-where-permission-requires-them.md) · [008 — Block releases with incomplete rights](008-block-releases-with-incomplete-rights.md) · [009 — Browse a topic and return to the same card](009-browse-a-topic-and-return-to-the-same-card.md) · [010 — Search within a topic and clear zero results](010-search-within-a-topic-and-clear-zero-results.md) · [011 — Teach all five skills with worked examples](011-teach-all-five-skills-with-worked-examples.md) · [013 — Save a validated goal with distinct exercises](013-save-a-validated-goal-with-distinct-exercises.md) · [018 — Keep goals within the original browser profile](018-keep-goals-within-the-original-browser-profile.md) · [019 — Cancel or confirm deletion of one plan](019-cancel-or-confirm-deletion-of-one-plan.md) · [020 — Retry aborted plan changes exactly once](020-retry-aborted-plan-changes-exactly-once.md)

## Requirements

[L2-001 First visit](../specs/L2.md#l2-001-first-visit) · [L2-004 Curriculum and articles](../specs/L2.md#l2-004-curriculum-and-articles) · [L2-005 Practical exercises](../specs/L2.md#l2-005-practical-exercises) · [L2-006 Real playback](../specs/L2.md#l2-006-real-playback) · [L2-007 Equivalent media alternatives](../specs/L2.md#l2-007-equivalent-media-alternatives) · [L2-008 Guided sequences](../specs/L2.md#l2-008-guided-sequences) · [L2-009 Resume guided learning](../specs/L2.md#l2-009-resume-guided-learning) · [L2-014 Removal and control](../specs/L2.md#l2-014-removal-and-control) · [L2-020 Missing and unreachable resources](../specs/L2.md#l2-020-missing-and-unreachable-resources)

## Design

[Find material](../detailed-designs/discovery/find-material/README.md) · [Follow a plan](../detailed-designs/learning/follow-a-plan/README.md) · [Practice a skill](../detailed-designs/learning/practice-a-skill/README.md) · [Watch a lesson](../detailed-designs/learning/watch-a-lesson/README.md) · [Control personal data](../detailed-designs/privacy/control-personal-data/README.md) · [Retry an action](../detailed-designs/recovery/retry-an-action/README.md)


- HTML states — [outline / resume](../mocks/pages/outline/resume.html) · [video / error](../mocks/pages/video/error.html) · [video / transcript](../mocks/pages/video/transcript.html) · [outline / success](../mocks/pages/outline/success.html)
- Magic Patterns — [outline / resume](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=dV7nqvparPYrQ21EaFGvHg) · [video / error](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=m5Eqv8d2d8oafVzaiSKpTV) · [video / transcript](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=dgp9sYTYehqVcntYmWofw3) · [outline / success](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=pmXHZVWsGCg621XGoJWokC). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`
- Components — [stepper](../design-system/components/stepper.html) · [progress-bar](../design-system/components/progress-bar.html) · [player](../design-system/components/player.html) · [slider](../design-system/components/slider.html)
- Patterns — [navigation](../design-system/patterns/navigation.html) · [content](../design-system/patterns/content.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, OutlinePage, LessonPage, PlayerPanel for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests

Start G and complete the article. Initially resume opens the wrong step. Interrupt the video, read the transcript and recover playback. Finish, reload and verify review preserves the count. Use the child test commands below as the ATDD suite.

## Slices

- [ ] [023 — Start real paused video on both devices](023-start-real-paused-video-on-both-devices.md) — L2-006.1, L2-006.2 · Candidate playback verified. Awaiting 007 and 009.
- [ ] [024 — Seek, replay and continue into practice](024-seek-replay-and-continue-into-practice.md) — L2-006.3, L2-005.3 · Candidate handoff verified. Awaiting 023 and 011 approval.
- [x] [048 — Narrate every video with Kokoro Heart](048-narrate-with-heart.md) — L2-006.4
- [ ] [025 — Offer synchronized captions and independent descriptions](025-offer-synchronized-captions-and-independent-descriptions.md) — L2-007.1, L2-007.2, L2-007.3. Both candidate transcripts lead to practice without playback. Awaiting 023 approval and signed review.
- [ ] [026 — Preview and start two ordered learning plans](026-preview-and-start-two-ordered-learning-plans.md) — L2-008.1, L2-008.2, L2-008.3 · Both candidate outlines and interrupted starts pass with synthetic data.
- [ ] [027 — Advance one guided step at a time](027-advance-one-guided-step-at-a-time.md) — L2-008.4 · The candidate advances once after retry and all seven steps of Listen with care pass in order.
- [ ] [028 — Resume, review and reopen completed steps](028-resume-review-and-reopen-completed-steps.md) — L2-009.1, L2-009.2, L2-009.3 · Both candidate guides resume independently. All seven reviews, personal creation and reopening a gap pass.
- [ ] [029 — Enforce the complete launch curriculum](029-enforce-the-complete-launch-curriculum.md) — L2-004.1 · Signed synthetic inventory and rendered candidate pass. Admission pending.
- [ ] [030 — Choose a starting point or resume from home](030-choose-a-starting-point-or-resume-from-home.md) — L2-001.1, L2-001.2, L2-001.3 · Candidate home, both starts and private resume pass. Reviews pending.
- [ ] [031 — Clear all Sento work without affecting other data](031-clear-all-sento-work-without-affecting-other-data.md) — L2-014.3 · Cancellation, denial, abort, retry and cross-tab guided reset preserve unrelated storage.
- [ ] [032 — Restore playback and text tracks independently](032-restore-playback-and-text-tracks-independently.md) — L2-020.3, L2-020.4 · Both guided videos recover one resource in place with unchanged outline counts.
- [ ] [033 — Recover search and escape a missing lesson](033-recover-search-and-escape-a-missing-lesson.md) — L2-020.1, L2-020.2 · Filtered results survive interrupted refresh and Back. Missing guided lessons offer both exits without changing progress.

## Notes

Effort is the sum of the children. Use their criterion tests and [execution contract](implementation-plan.md) for acceptance. Start with the missing outcome in 023. Require green success, failure and recovery cases across all children before closing. External prerequisites apply to the children that link them.
