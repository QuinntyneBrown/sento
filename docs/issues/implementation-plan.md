# Sento implementation plan

Execute the 47 paths below in order. Journey IDs follow the value order in [journeys](../journeys.md). The [65 developer-days](../estimates/README.md) plus one day each for 047 and 048 exclude completed preparation. Estimates include acceptance work. See each issue for test evidence and outstanding reviews.

The highest-ranked guided experience needs real articles, exercises, accessible clips and safe progress writes. Deliver one credited pair first. Use it to unlock practice and personal plans where possible while the media work for guided plans matures. Direct links let learners try features before final home navigation. Access, privacy and failure handling start with each view. Later audits exercise the integrated candidate.

## Execution contract

Run the [development readiness check](readiness.md) to reconcile candidate evidence and separate pending release reviews.

- Use implementing-issues and implementing-incrementally, plus applicable stack skills including angular-developer for Angular. Follow the [issue checklist](TEMPLATE.md) and [shared contracts](../detailed-designs/README.md). The checkout has no separate definition-of-done file. Resolve the framework and hosting choices at the first shell. Keep releases isolated until authorized.
- Treat [L1 assumptions](../specs/L1.md) as provisional. Obtain editorial and rights evidence for original content and playable media. Confirm supported devices, service targets and maintainer roles before sign-off. Use the [Sento canvas](../designs.md) and [design system](../design-system/README.md). Verify dark styling and the 73 derived states with design reviewers. The 75 pinned frames anchor the visual review.
- Apply [data safeguards](../specs/L2.md#l2-013-private-reflection-and-storage), L2-014–015 and L2-017–021 whenever applicable. Use synthetic data only. Validate same-origin responses and stable IDs. Preserve old IndexedDB records on conflicts or aborts. Test denial and retry on each new write. No stored reflections, goal telemetry or automatic completion.
- Each criterion has one primary owner. Run its test for each added resource, state and device. Extend earlier checks when a later slice adds a destination or write. Use isolated fixtures for unfinished peers, then repeat against integrated features. In particular repeat the first-save disclosure at guided start and the lesson handoff on video completion.
- Apply [L2-025](../specs/L2.md#l2-025-acceptance-evidence) from the first slice. Give every executable test file an Acceptance Test, Traces to and Description header. Name tests by full criterion ID. Record command, path, baseline failure, passing rerun and final revision regressions. Missing tooling or an unexpected pass blocks production edits until resolved. No fixed sleeps, skips or weakened assertions. Use real success responses, bounded events and targeted faults. Attach editorial and assistive-technology reviews separately.
- Before each push run the affected tests, full implemented acceptance suite and npm test. The current npm script checks only the viewer. Verify the remote SHA and update the issue, its parent, requirements and journey completion with evidence. The final audit needs the results of every preceding path.

## Ordered implementation paths

### Batch 1 · Orders 1–20

Assign these 20 slices in order. A queue entry does not count as completed work. Verify each prerequisite on `main` before starting dependent work.

| Order | Repository path | Journey | Days | Direct prerequisites |
|---:|---|---|---:|---|
| 1 | `docs/issues/004-record-authorship-before-admitting-a-lesson.md` | J22 Publish approved lessons | 1 | None |
| 2 | `docs/issues/005-read-an-example-and-open-its-exercise.md` | J03 Learn from everyday examples | 2 | 004 |
| 3 | `docs/issues/006-practice-privately-without-writing-an-answer.md` | J02 Practice an emotional skill | 1 | 005 |
| 4 | `docs/issues/007-show-credits-where-permission-requires-them.md` | J22 Publish approved lessons | 1 | 005 |
| 5 | `docs/issues/008-block-releases-with-incomplete-rights.md` | J22 Publish approved lessons | 2 | 007 |
| 6 | `docs/issues/009-browse-a-topic-and-return-to-the-same-card.md` | J09 Browse by topic | 2 | 006 |
| 7 | `docs/issues/010-search-within-a-topic-and-clear-zero-results.md` | J10 Search the catalogue | 2 | 009 |
| 8 | `docs/issues/011-teach-all-five-skills-with-worked-examples.md` | J03 Learn from everyday examples | 1 | 006 |
| 9 | `docs/issues/013-save-a-validated-goal-with-distinct-exercises.md` | J05 Create a personal plan | 2 | 006 |
| 10 | `docs/issues/014-skip-reflection-and-carry-practice-into-a-draft.md` | J02 Practice an emotional skill | 1 | 013 |
| 11 | `docs/issues/015-add-a-lesson-exercise-to-a-saved-plan.md` | J05 Create a personal plan | 1 | 014 |
| 12 | `docs/issues/016-count-reverse-and-finish-personal-practice.md` | J06 Track personal progress | 2 | 013 |
| 13 | `docs/issues/017-reopen-and-revise-one-of-two-similar-plans.md` | J12 Revise a saved plan | 2 | 016 |
| 14 | `docs/issues/018-keep-goals-within-the-original-browser-profile.md` | J13 Keep personal work private | 2 | 017, 010 |
| 15 | `docs/issues/019-cancel-or-confirm-deletion-of-one-plan.md` | J18 Remove personal data | 1 | 017 |
| 16 | `docs/issues/020-retry-aborted-plan-changes-exactly-once.md` | J17 Recover an unsaved change | 2 | 015, 017, 019 |
| 17 | `docs/issues/021-quarantine-and-discard-only-a-damaged-record.md` | J21 Isolate a damaged plan | 1 | 020 |
| 18 | `docs/issues/023-start-real-paused-video-on-both-devices.md` | J04 Watch a video lesson | 2 | 009, 007 |
| 19 | `docs/issues/024-seek-replay-and-continue-into-practice.md` | J04 Watch a video lesson | 2 | 023, 011 |
| 20 | `docs/issues/025-offer-synchronized-captions-and-independent-descriptions.md` | J11 Choose a video alternative | 3 | 023 |

### Batch 2 required · Outstanding paths 21–40

These 20 slices exceed the first Tutti batch limit. Run another assignment batch after checking the published results of batch 1. Reconcile open slices against the issue files, carry forward unresolved prerequisites and keep the order below. For example, 026 needs verified results from 024, 025, 013 and 020.

| Order | Repository path | Journey | Days | Direct prerequisites |
|---:|---|---|---:|---|
| 21 | `docs/issues/026-preview-and-start-two-ordered-learning-plans.md` | J01 Follow a guided plan | 2 | 024, 025, 013, 020 |
| 22 | `docs/issues/027-advance-one-guided-step-at-a-time.md` | J01 Follow a guided plan | 1 | 026 |
| 23 | `docs/issues/028-resume-review-and-reopen-completed-steps.md` | J07 Resume guided learning | 2 | 027 |
| 24 | `docs/issues/029-enforce-the-complete-launch-curriculum.md` | J03 Learn from everyday examples | 1 | 026, 008 |
| 25 | `docs/issues/030-choose-a-starting-point-or-resume-from-home.md` | J08 Choose where to start | 1 | 028, 010, 018 |
| 26 | `docs/issues/031-clear-all-sento-work-without-affecting-other-data.md` | J18 Remove personal data | 1 | 028, 019 |
| 27 | `docs/issues/032-restore-playback-and-text-tracks-independently.md` | J20 Recover interrupted media | 2 | 028 |
| 28 | `docs/issues/033-recover-search-and-escape-a-missing-lesson.md` | J19 Recover missing content | 1 | 028, 010 |
| 29 | `docs/issues/035-restrict-publication-and-enforce-secure-delivery.md` | J23 Review access controls | 2 | 008, 030 |
| 30 | `docs/issues/036-render-untrusted-text-safely-and-reject-unsafe-builds.md` | J23 Review access controls | 1 | 035, 017 |
| 31 | `docs/issues/037-alert-on-sustained-outages-and-record-recovery.md` | J25 Detect delivery outages | 3 | 035, 023 |
| 32 | `docs/issues/038-meet-cold-load-and-interaction-budgets.md` | J26 Check performance under load | 2 | 030, 016 |
| 33 | `docs/issues/039-sustain-concurrent-public-reads.md` | J26 Check performance under load | 1 | 038 |
| 34 | `docs/issues/040-operate-every-view-by-keyboard-and-screen-reader.md` | J14 Navigate with assistive technology | 3 | 031, 032, 033, 037, 021 |
| 35 | `docs/issues/041-retain-drafts-across-rotation-and-text-enlargement.md` | J15 Switch screen sizes | 2 | 040 |
| 36 | `docs/issues/042-verify-contrast-touch-targets-and-reduced-motion.md` | J16 Use visual and touch controls | 2 | 041 |
| 37 | `docs/issues/044-complete-guided-learning-across-a-media-outage.md` | J24 Verify both learner journeys | 1 | 042, 029 |
| 38 | `docs/issues/045-complete-a-personal-plan-through-a-failed-edit.md` | J24 Verify both learner journeys | 2 | 042, 015 |
| 39 | `docs/issues/047-keep-the-header-visible.md` | J15 Switch screen sizes | 1 | None |
| 40 | `docs/issues/048-narrate-with-heart.md` | J04 Watch a video lesson | 1 | 023 |
| 41 | `docs/issues/049-deploy-locally.md` | J28 Deploy locally | 1 | None |
| 42 | `docs/issues/050-remove-preview-notice.md` | J28 Deploy locally | 1 | 049 |
| 43 | `docs/issues/051-apply-the-gold-coral-and-green-palette.md` | J16 Use visual and touch controls | 1 | None |
| 44 | `docs/issues/053-watch-expert-videos-in-sento.md` | J04 Watch a video lesson | 2 | None |
| 45 | `docs/issues/054-replace-every-lesson-with-sourced-material.md` | J03 Learn from everyday examples | 2 | 053 |
| 46 | `docs/issues/055-find-videos-by-format-and-expert.md` | J09 Browse by topic | 1 | 054 |
| 47 | `docs/issues/046-reject-incomplete-release-evidence.md` | J27 Audit release evidence | 2 | 044, 045, 036, 039, 047, 048 |
