# Sento issue index

From the repository root, run `npm run issues` with Node.js and open
[the Issues Viewer](http://127.0.0.1:4321). No package install is needed
to browse. Use `PORT=5000 npm run issues` to change the port. Stop with Ctrl+C.
Alternatively, open [index.html](../../tools/issues-viewer/index.html)
from disk and choose the repository or its `docs` folder.

The viewer builds the index from numbered Markdown files in this directory.
An empty list means there are no numbered records. Edit the files to update
the viewer. The index and template stay out of the list.

## Add an epic or issue

1. Copy [TEMPLATE.md](TEMPLATE.md) to `NNN-short-slug.md`. Use the next free number,
   counting both types. Never reuse a number.
2. Use `# NNN — Title` as the first heading. Keep the metadata on one line
   with the middle dots and bold labels intact. For example

   **Status:** Open · **Type:** Slice · **Journey:** J01 · **Effort:** 2 days

3. Use `Epic` to group work and link its slices in a checklist. Use `Slice`
   for individual issues. Enter a journey code or `n/a` and effort in days.
4. Link prerequisites under Dependencies using relative Markdown links such
   as `[Design system](002-design-system.md)`. Linked Markdown must stay within
   `docs/`. Use **Back to issue** to return.
5. Tick items by changing `- [ ]` to `- [x]`. Change `Open` to `Completed`
   when finished. `Done` and `Closed` also count as complete. Slice completion
   and effort use status, while checklist progress counts individual ticks.
   All three totals exclude epics.

## Test the viewer

With Node.js 22 or newer, run `npm ci`, `npx playwright install chromium`
and `npm test`. Playwright starts a loopback server per test and removes
its temporary issues afterwards.

## Ranked delivery

The [implementation plan](implementation-plan.md) lists only work to build. Journey IDs count data rows in [journeys](../journeys.md) from J01. Epic effort rolls up its children. The viewer also counts two completed preparation days outside the original 65-day estimate and one day each for 047, 048, 049, 050 and 051.

- [001 — Review every Sento interface from disk](001-html-mocks.md)
- [002 — Browse Sento’s design system](002-design-system.md)
- [049 — Deploy the latest build locally](049-deploy-locally.md) · J28 · 1d · Completed
- [050 — Remove the local preview notice](050-remove-preview-notice.md) · J28 · 1d · Completed

### [003 — Publish a first lesson and practice it](003-publish-a-first-lesson-and-practice-it.md)

- [004 — Record authorship before admitting a lesson](004-record-authorship-before-admitting-a-lesson.md) · J22 · 1d · Blocked on signed inventory
- [005 — Read an example and open its exercise](005-read-an-example-and-open-its-exercise.md) · J03 · 2d · Blocked on approved content from 004
- [006 — Practice privately without writing an answer](006-practice-privately-without-writing-an-answer.md) · J02 · 1d · Linked practice passes locally. Approved pair pending.
- [007 — Show credits where permission requires them](007-show-credits-where-permission-requires-them.md) · J22 · 1d · Local reader and credits integrated. Signed review pending.
- [008 — Block releases with incomplete rights](008-block-releases-with-incomplete-rights.md) · J22 · 2d · Blocked on signed 007 integration
- [009 — Browse a topic and return to the same card](009-browse-a-topic-and-return-to-the-same-card.md) · J09 · 2d · Candidate passes. Blocked on 006.
- [010 — Search within a topic and clear zero results](010-search-within-a-topic-and-clear-zero-results.md) · J10 · 2d · Filtered return through practice passes. Awaiting 009 sign-off.
- [011 — Teach all five skills with worked examples](011-teach-all-five-skills-with-worked-examples.md) · J03 · 1d · Blocked on approved material through 006

### [012 — Build and protect a personal routine](012-build-and-protect-a-personal-routine.md)

- [013 — Save a validated goal with distinct exercises](013-save-a-validated-goal-with-distinct-exercises.md) · J05 · 2d · Candidate passes. Blocked through 006 on approved exercises.
- [014 — Skip reflection and carry practice into a draft](014-skip-reflection-and-carry-practice-into-a-draft.md) · J02 · 1d · Candidate passes. Blocked through 013 on approved exercises.
- [015 — Add a lesson exercise to a saved plan](015-add-a-lesson-exercise-to-a-saved-plan.md) · J05 · 1d · Candidate passes. Blocked through 014 on approved exercises.
- [016 — Count, reverse and finish personal practice](016-count-reverse-and-finish-personal-practice.md) · J06 · 2d · Candidate passes. Blocked through 013 on approved exercises.
- [017 — Reopen and revise one of two similar plans](017-reopen-and-revise-one-of-two-similar-plans.md) · J12 · 2d · Verified with 016 controls. Awaiting approved exercises.
- [018 — Keep goals within the original browser profile](018-keep-goals-within-the-original-browser-profile.md) · J13 · 2d · Candidate privacy checks pass. Awaiting 017 and 010 sign-off.
- [019 — Cancel or confirm deletion of one plan](019-cancel-or-confirm-deletion-of-one-plan.md) · J18 · 1d · Candidate verified. Blocked through 017 on approved content.
- [020 — Retry aborted plan changes exactly once](020-retry-aborted-plan-changes-exactly-once.md) · J17 · 2d · Verified with the 019 dialog. Awaiting approved exercises.
- [021 — Quarantine and discard only a damaged record](021-quarantine-and-discard-only-a-damaged-record.md) · J21 · 1d · Discard and cross-tab recovery pass with 020. Awaiting approved exercises.

### [022 — Learn by video and finish a guided plan](022-learn-by-video-and-finish-a-guided-plan.md)

- [023 — Start real paused video on both devices](023-start-real-paused-video-on-both-devices.md) · J04 · 2d · Candidate playback verified. Awaiting 007 and 009.
- [024 — Seek, replay and continue into practice](024-seek-replay-and-continue-into-practice.md) · J04 · 2d · Candidate handoff verified. Awaiting 023 and 011 approval.
- [048 — Narrate every video with Kokoro Heart](048-narrate-with-heart.md) · J04 · 1d · Completed
- [025 — Offer synchronized captions and independent descriptions](025-offer-synchronized-captions-and-independent-descriptions.md) · J11 · 3d · Both candidate transcripts lead to practice without playback. Awaiting 023 approval and signed review.
- [026 — Preview and start two ordered learning plans](026-preview-and-start-two-ordered-learning-plans.md) · J01 · 2d
- [027 — Advance one guided step at a time](027-advance-one-guided-step-at-a-time.md) · J01 · 1d
- [028 — Resume, review and reopen completed steps](028-resume-review-and-reopen-completed-steps.md) · J07 · 2d
- [029 — Enforce the complete launch curriculum](029-enforce-the-complete-launch-curriculum.md) · J03 · 1d
- [030 — Choose a starting point or resume from home](030-choose-a-starting-point-or-resume-from-home.md) · J08 · 1d
- [031 — Clear all Sento work without affecting other data](031-clear-all-sento-work-without-affecting-other-data.md) · J18 · 1d
- [032 — Restore playback and text tracks independently](032-restore-playback-and-text-tracks-independently.md) · J20 · 2d
- [033 — Recover search and escape a missing lesson](033-recover-search-and-escape-a-missing-lesson.md) · J19 · 1d

### [034 — Operate and review the release safely](034-operate-and-review-the-release-safely.md)

- [035 — Restrict publication and enforce secure delivery](035-restrict-publication-and-enforce-secure-delivery.md) · J23 · 2d
- [036 — Render untrusted text safely and reject unsafe builds](036-render-untrusted-text-safely-and-reject-unsafe-builds.md) · J23 · 1d
- [037 — Alert on sustained outages and record recovery](037-alert-on-sustained-outages-and-record-recovery.md) · J25 · 3d
- [038 — Meet cold-load and interaction budgets](038-meet-cold-load-and-interaction-budgets.md) · J26 · 2d
- [039 — Sustain concurrent public reads](039-sustain-concurrent-public-reads.md) · J26 · 1d
- [040 — Operate every view by keyboard and screen reader](040-operate-every-view-by-keyboard-and-screen-reader.md) · J14 · 3d
- [041 — Retain drafts across rotation and text enlargement](041-retain-drafts-across-rotation-and-text-enlargement.md) · J15 · 2d
- [042 — Verify contrast, touch targets and reduced motion](042-verify-contrast-touch-targets-and-reduced-motion.md) · J16 · 2d
- [051 — Apply the gold, coral and green palette](051-apply-the-gold-coral-and-green-palette.md) · J16 · 1d · Completed
- [047 — Keep the header visible](047-keep-the-header-visible.md) · J15 · 1d · Completed

### [043 — Prove both journeys before release](043-prove-both-journeys-before-release.md)

- [044 — Complete guided learning across a media outage](044-complete-guided-learning-across-a-media-outage.md) · J24 · 1d
- [045 — Complete a personal plan through a failed edit](045-complete-a-personal-plan-through-a-failed-edit.md) · J24 · 2d
- [046 — Reject incomplete release evidence](046-reject-incomplete-release-evidence.md) · J27 · 2d

### [052 — Learn from real experts](052-learn-from-real-experts.md)

- [053 — Watch expert videos in Sento](053-watch-expert-videos-in-sento.md) · J04 · 2d · Completed
- [054 — Replace every lesson with sourced material](054-replace-every-lesson-with-sourced-material.md) · J03 · 2d · Completed
- [055 — Find videos by format and expert](055-find-videos-by-format-and-expert.md) · J09 · 1d · Completed
