# 046 — Reject incomplete release evidence

**Status:** Open · **Type:** Slice · **Journey:** J27 · **Effort:** 2 days

## Goal

Match each criterion to passing tests and required reviews before release. Audit synthetic evidence bundles before the real candidate.

## Dependencies

[044 — Complete guided learning across a media outage](044-complete-guided-learning-across-a-media-outage.md) · [045 — Complete a personal plan through a failed edit](045-complete-a-personal-plan-through-a-failed-edit.md) · [036 — Render untrusted text safely and reject unsafe builds](036-render-untrusted-text-safely-and-reject-unsafe-builds.md) · [039 — Sustain concurrent public reads](039-sustain-concurrent-public-reads.md) · [047 — Keep the header visible](047-keep-the-header-visible.md) · [048 — Narrate every video with Kokoro Heart](048-narrate-with-heart.md)

## Requirements

[L2-025 Acceptance evidence](../specs/L2.md#l2-025-acceptance-evidence)

## Design

[Verify journeys](../detailed-designs/verification/verify-journeys/README.md)

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially missing manual review passes. Reject each omission by criterion, restore the attachment and verify the final SHA and all device results.

### L2-025.1

Given a planned implementation slice, when tests are reviewed before production edits, then every included criterion maps to an executable test by L2 ID and criterion number and each test file header contains Acceptance Test, Traces to with L2 IDs and Description.

Parse fixture suite with missing mapping then missing header. Verify both block and corrected suite enumerates all tests.

`npx playwright test tests/acceptance/verify-journeys.spec.mjs -g 'L2-025.1'`

### L2-025.2

Given new behavior, when tests run before and after implementation, then evidence records path, command, expected failure on missing behavior, passing rerun and passing regressions on the final revision.

Submit setup failure then assertion failure and passing reruns. Check report rejects setup and binds final regression SHA.

`npx playwright test tests/acceptance/verify-journeys.spec.mjs -g 'L2-025.2'`

### L2-025.3

Given browser tests, when reviewed, then page and component objects own locators and actions, specs assert visible outcomes and no fixed sleeps, skipped cases or weakened assertions exist.

Review sample with locator in spec, assertion in object, sleep, skip and removed expectation. Reject each then verify corrected suite.

`npx playwright test tests/acceptance/verify-journeys.spec.mjs -g 'L2-025.3'`

### L2-025.4

Given a release candidate, when the coverage report is checked, then every criterion has passing evidence and non-browser tests explain their scope, with manual accessibility and editorial evidence attached to the corresponding checks.

Drop one manual attachment and one device result separately. Check blocked IDs and full coverage after restoring both.

`npx playwright test tests/acceptance/verify-journeys.spec.mjs -g 'L2-025.4'`

Write each named case first. Confirm red on the missing outcome, fix setup errors or investigate unexpected passes before coding, then make the smallest passing change. Rerun, refactor and record green results and regressions under the [execution contract](implementation-plan.md).

Non-browser scope — The auditor inspects test sources and evidence files. Browser results are required inputs. Use the Playwright test runner without a page fixture.

## Definition of done

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. N/A — The auditor inspects test sources and evidence files. Browser results are required inputs.
- [x] 4. N/A — The auditor inspects test sources and evidence files. Browser results are required inputs.
- [x] 5. N/A — The auditor inspects test sources and evidence files. Browser results are required inputs.
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing and `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated and pushed to `main`

## Notes

Parent — [043 — Prove both journeys before release](043-prove-both-journeys-before-release.md). J27 in [journeys](../journeys.md) — Audit release evidence. Block completion on missing prerequisite evidence or an unresolved acceptance failure.

## Verification

Starting at 4a4d047, the four mapped checks failed to obtain criterion
diagnostics for absent mapping, setup failure, misplaced browser work and
missing accessibility review. The isolated publisher also accepted an
otherwise complete catalogue without acceptance evidence. The corrected
checks exercise rejection and restoration, including signature tampering,
editorial omission, device gaps and local promotion with isolated test keys.

Run the commands above, then unfiltered `npm run readiness` and `npm test`
on the same clean commit. The [audit procedure](readiness.md#final-candidate-audit--046)
records each result and enumerates the independent inputs. Steps 3–5 are N/A
for this evidence audit. Keep 046, its parent and J27 open pending the signed
release history and reviews, approved distribution and real-device reruns.
