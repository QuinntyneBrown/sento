# Verify both journeys

## Overview

A journey test follows one learner across views of the running candidate. Acceptance evidence connects each numbered criterion to a test, a revision and an observed outcome.

## Description

**Components and dependencies.** `CoverageReport` presents the interaction. `EvidenceGate.check` maps `CaseResult` to `Coverage`. The [shared contracts](../../README.md) connect this feature to L2-001–L2-023.

The report joins the specification inventory to test titles and file headers. Each criterion has a stable test name. The runner records the command, path, baseline revision, expected assertion failure, passing change and final regression result. A setup error or unexpected pass blocks the implementation step until the fixture or scope is corrected.

The gate checks both device projects and linked editorial, security and accessibility reviews. It rejects missing IDs, skips, stale revisions, weakened assertions and absent non-browser rationale. Reviewers inspect object boundaries and compare the red and green assertions. The report lists unresolved IDs for rerun. Only synthetic fixtures enter isolated profiles. Sanitized evidence excludes private strings, storage dumps and raw traces.

### Local deployment

`npm run deploy:local` starts the same foreground process as `npm run preview`.
The entry point in `tools/candidate.mjs` prints the address returned by `redirectTo`
once both loopback ports are listening. HTTP on 4322 redirects to HTTPS on 4323.
The candidate reads mapped files on each request and disables caching. Saved static
edits appear on refresh. Restart for server changes. Ctrl+C stops both listeners.
Local example data stays outside the release process. The server leaves the learner
layout intact on static pages and generated credits. The article illustration template
and video poster remain local additions. Neither requires a visible status notice.
The shared lesson inset sets the distance between the header and video metadata.

![Local deployment sequence](diagrams/local.png)

### Acceptance test design

Tests run in `tests/acceptance/verify-journeys.spec.mjs` unless otherwise indicated. The [test strategy](../../README.md) defines shared fixtures, objects and evidence.

| Test | Given, when, then | Setup and verification |
| --- | --- | --- |
| `L2-024.1` | Given a fresh profile on touch mobile at 390 by 844 and desktop at 1440 by 900, when each runs the learning journey, then the spec verifies topic browsing, empty search and recovery, article reading, real playback, captions, transcript, guided step completion, reload, resume and final completion. | Learning journey on G. Check every transition including zero count, Clear, actual frame, cue, paragraph, resume title and full outline. |
| `L2-024.2` | Given the same device matrix, when each runs the personal journey, then the spec verifies invalid input, correction, exercise selection, creation, partial progress, failed save, retry, restart, revision, completion and confirmed deletion. | Personal journey on P. Assert linked error, corrected goal, partial count, failed edit, retry, restart, replacement, full count and absence after delete. |
| `L2-024.3` | Given an interrupted video request on each device, when the learning spec opens the transcript and retries after restoration, then it verifies visible transcript text, resumed playback and preserved step count. | Interrupt G video after first check. Check transcript before restoring response, moving time after retry and one completed step. |
| `L2-024.4` | Run the local deployment command after editing an asset. | `deploy-locally.spec.mjs` checks the printed origin, redirect, home and edited bytes. |
| `L2-024.5` | Follow local links and open a video without the preview notice. | `release-material.spec.mjs` checks absence, credits and spacing in both themes on phone and desktop. |
| `L2-025.1` | Given a planned implementation slice, when tests are reviewed before production edits, then every included criterion maps to an executable test by L2 ID and criterion number and each test file header contains Acceptance Test, Traces to with L2 IDs and Description. | Parse fixture suite with missing mapping then missing header. Verify both block and corrected suite enumerates all tests. |
| `L2-025.2` | Given new behavior, when tests run before and after implementation, then evidence records path, command, expected failure on missing behavior, passing rerun and passing regressions on the final revision. | Submit setup failure then assertion failure and passing reruns. Check report rejects setup and binds final regression SHA. |
| `L2-025.3` | Given browser tests, when reviewed, then page and component objects own locators and actions, specs assert visible outcomes and no fixed sleeps, skipped cases or weakened assertions exist. | Review sample with locator in spec, assertion in object, sleep, skip and removed expectation. Reject each then verify corrected suite. |
| `L2-025.4` | Given a release candidate, when the coverage report is checked, then every criterion has passing evidence and non-browser tests explain their scope, with manual accessibility and editorial evidence attached to the corresponding checks. | Drop one manual attachment and one device result separately. Check blocked IDs and full coverage after restoring both. |

## Requirements

| L2 ID | Refines (L1) | Requirement |
| --- | --- | --- |
| `L2-024` | `L1-011` | Exercise the running application using Playwright and the Page Object Model. |
| `L2-025` | `L1-011` | Keep coverage auditable as the product changes. |

## Diagrams

### C4 context

The maintainer uses Sento to verify both journeys.

![Verify both journeys — C4 context](diagrams/c4-context.png)

### C4 container

The Sento maintainer tools accesses candidate and test evidence through Isolated test environment.

![Verify both journeys — C4 container](diagrams/c4-container.png)

### C4 component

`CoverageReport` delegates `CaseResult` processing to `EvidenceGate`.

![Verify both journeys — C4 component](diagrams/c4-component.png)

### Class structure

`CaseResult` carries the fields that `EvidenceGate` uses for this operation.

![Verify both journeys — Class structure](diagrams/class-structure.png)

### Journey regression tests

`L2-024` — The runner compares results from both device projects. Missing transitions block acceptance.

![Verify both journeys — Journey regression tests](diagrams/sequence-l2-024.png)

### Acceptance evidence

`L2-025` — The report joins test IDs to evidence for one revision. A missing result leaves the criterion open.

![Verify both journeys — Acceptance evidence](diagrams/sequence-l2-025.png)

### Guided restart boundary

Run L2-024.1 and L2-024.3 together in one persistent profile per matrix cell. Block only MP4 requests after checking the article. Keep the transcript open through retry. Announce restored video in the existing polite notice on actual playback. Reload and restart before checking the video so the resume target and prior count are independently observable. Follow the remaining steps through the completed outline.

### Personal restart boundary

Enter through Build a personal plan. Follow the validation link, correct the goal and check one of two exercises. Abort a personal put after request success and compare the pending draft with a separate view of committed progress. Retry the goal change once storage returns. Keep the revised card open so the learner can verify individual checks immediately. Restart through Resume my plans and replace only the unfinished exercise. Complete the new selection, confirm deletion and reload the empty list.

### Release decision

Use Playwright discovery for executable identities, including parameterized titles.
Join live results to the issue path, criterion and device. Inspect spec headers
and page boundaries, then compare assertion counts with reviewed minima.
Keep semantic assertion review independent of these mechanical checks.
A trusted reviewer signs the evidence for the exact inventory version and Git
revision. Recheck at launch and before local catalogue promotion. Isolated
rights packets and development runs cannot authorize a launch.
