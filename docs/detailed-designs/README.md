# Sento detailed designs

Proposed architecture for the [project brief](../project-brief.md), [L1 outcomes](../specs/L1.md) and [L2 criteria](../specs/L2.md). Each feature owns its listed criteria. Dependencies identify integration points. The 91 cases describe future tests.

| Parent | Feature | Requirements | Cases |
| --- | --- | --- | ---: |
| `L1-001` | [Find learning material](discovery/find-material/README.md) | `L2-001`, `L2-002`, `L2-003` | 9 |
| `L1-002` | [Practice a skill](learning/practice-a-skill/README.md) | `L2-004`, `L2-005` | 6 |
| `L1-003` | [Watch a lesson](learning/watch-a-lesson/README.md) | `L2-006`, `L2-007` | 6 |
| `L1-002` | [Expert library](learning/expert-library/README.md) | `L2-026` | 6 |
| `L1-004` | [Follow a guided plan](learning/follow-a-plan/README.md) | `L2-008`, `L2-009` | 7 |
| `L1-005` | [Manage a personal plan](practice/manage-a-plan/README.md) | `L2-010`, `L2-011`, `L2-012` | 10 |
| `L1-006` | [Control personal data](privacy/control-personal-data/README.md) | `L2-013`, `L2-014`, `L2-015` | 12 |
| `L1-007` | [Release approved material](publication/release-material/README.md) | `L2-016` | 3 |
| `L1-008` | [Operate each view](access/operate-each-view/README.md) | `L2-017`, `L2-018`, `L2-019` | 11 |
| `L1-009` | [Retry an interrupted action](recovery/retry-an-action/README.md) | `L2-020`, `L2-021` | 7 |
| `L1-010` | [Monitor delivery quality](operations/monitor-delivery/README.md) | `L2-022`, `L2-023` | 7 |
| `L1-011` | [Verify both journeys](verification/verify-journeys/README.md) | `L2-024`, `L2-025` | 7 |

## Shared contracts

Sento serves a static web application and versioned public content over HTTPS. The browser performs discovery, playback and plan changes. A separate release job validates and promotes immutable content. Synthetic checks observe delivery independently. The local issues viewer has no learner-facing role.

| Boundary | Contract | Failure behavior |
| --- | --- | --- |
| Browser → content host | `GET /catalog.json` returns a release ID, topic dictionary and published cards. Each card carries a stable ID, format, title, summary, topic IDs, positive integer minutes and same-origin resource path. | Check status and schema before replacing the current index. Keep the active filters on timeout or invalid data. |
| Card → resource | Versioned JSON returns a matching ID and a tagged article, exercise, video or guide body. Guide steps pair stable step and resource IDs. Video bodies reference media, captions, transcript, duration and activity ID. | Reject unknown tags and mismatched IDs. Never reuse retired IDs. Resolve related links within one release. |
| Player → host | Media accepts byte ranges and returns partial content with the requested range or a full playable response. Text tracks and transcripts have independent URLs. | Surface decode, transport and track errors separately. A retry replaces only the failed request. |
| Browser → local storage | IndexedDB database `sento` separates `guided` and `personal` stores. A guide key maps to step IDs and completion flags. A personal key maps to a goal and ordered exercise IDs with completion flags. | Decode each record independently. An aborted upgrade leaves the prior version intact. No automatic reset occurs. |
| Browser → view | Read results distinguish ready, missing, invalid and unavailable. Write results distinguish committed, invalid, conflict and unavailable. | Announce one outcome. Restore focus to the relevant field or retry control. Keep sensitive values out of errors. |
| Build → host | Promote one verified manifest and its immutable assets together. Retain the previous release for rollback. | A failed gate leaves the active release unchanged. Rollback restores the previous manifest without touching profiles. |

Each change compares the original snapshot with the current record inside a read-write transaction. Matching desired state makes a repeated command a success. A mismatch against both snapshots signals conflict. Only the transaction completion event updates the saved view. Tabs invalidate affected records after commit. A stale editor cannot recreate a deleted plan by updating it. Retrieved goals stay out of the document title, history state, network and reporting tools.

The public shell renders semantic HTML and uses the [starter tokens](../design-system/tokens/tokens.css). The shell loads public resources by allowlisted path. It excludes third-party analytics and never persists search strings. Browser fragments carry only opaque local keys. The local model provides no isolation within a shared profile, backup or cross-device recovery.

**Dependency order.** The catalogue schema and rights inventory support the first article and exercise. Discovery links depend on published IDs. Video adds independent text resources. Guided learning consumes all three formats. Personal planning consumes exercises independently of guide completion. Both progress flows depend on the same disclosure, transaction and recovery rules. Accessibility, security and evidence checks apply from the first slice. Release evaluation consumes journey results and performance samples.

**Open decisions.** The [L1 assumptions](../specs/L1.md) define the proposed scope. Identity and backup policy, saved journaling, intended ages and languages, editorial owners, supported fleet and final service objectives remain `<TO SUPPLY>`. The design proposes IndexedDB and static delivery. It leaves framework and hosting vendor selection open.

## Test strategy

Each feature table defines acceptance test names by full criterion ID. The middle column gives the input, action and oracle. The last column adds fixtures, instrumentation or a negative control. These paths describe planned files. The existing `npm test` command covers the issues viewer.

**Playwright with the Page Object Model.** The proposed projects run the served production build on touch mobile at 390 × 844 and desktop at 1440 × 900. Each test starts with an isolated profile. Restart cases reopen the same temporary profile after closing the browser. The harness removes it after the test.

| Object under `tests/acceptance/objects/` | Actions and observable elements |
| --- | --- |
| `HomePage`, `DiscoveryPage`, `Card` | Open an entry, select a topic, submit, clear, follow and return. Expose heading, ordered links, active element and live count. |
| `LessonPage`, `ExercisePage`, `PlayerPanel` | Follow activity, add, play, pause, seek, toggle captions and open transcript. Expose headings, current cue, elapsed label, transcript and replay control. |
| `OutlinePage`, `PlansPage`, `PlanEditor` | Start, resume, check, revise, submit and cancel. Expose step position, selection, linked errors, goal and progress text. |
| `ConfirmDialog`, `RecoveryPanel`, `AppShell` | Confirm, dismiss, retry and navigate by keyboard. Expose focused control, warning, status and return link. |

Page objects compose reusable component objects. Objects own role and label locators and actions. Specs own visible expectations. The harness waits for observable states and media events with bounded deadlines. It avoids fixed sleeps, skips and relaxed assertions. Request interception targets failure cases only. Restored routes serve real content. A test adapter faults storage at the transaction boundary and leaves the successful path on IndexedDB.

**Synthetic data.** The fixture catalogue includes five skill topics, distinct article and exercise pairs, two captioned real clips and two guides. G begins with article A1, video V1 and exercise E1. H shares A1 and includes V2. Remaining steps cover all five pairs. Search fixtures add tied titles and overlapping topic tags. P and Q denote separate local IDs with the fictional goal “Name a feeling”. Each case specifies its own subset of E1, E2 and E3. Canary values exist only in memory. Test reports omit raw storage, form captures and network bodies.

**State coverage.** The viewport sweep visits home, lists, search, detail, guide outline and step, plan editor and summary, dialogs, player and transcript. It includes loading, empty, populated, invalid, failed, recovered and complete states where applicable. Each width checks reachable actions and focus. Manual review adds reading order, speech, text enlargement and contrast. Media tests use the L2-022 shaped connection and actual decoding.

**Evidence procedure.** Each proposed file starts with `Acceptance Test`, `Traces to` with its L2 IDs and `Description`. The planned command is `npx playwright test tests/acceptance/<feature>.spec.mjs -g '<criterion>'` with an exact criterion title filter. The runner records the missing-behavior failure before production edits. The same assertion passes after the smallest change. Refactoring precedes rerunning the full acceptance suite and repository tests on the final revision. Evidence records command, path, criterion, revision, device, outcome and review attachments.

Non-browser tests in the same suite use runner fixtures without a page where a browser cannot establish the result. Inventory and grant checks examine source and permission records. Policy and privacy checks inspect server decisions, built assets and data sinks. Load and incident tests measure service timing and notification state. Coverage checks inspect test files and revision reports. Each corresponding case records that scope. Editorial, audio, attribution and assistive technology judgments require signed review evidence alongside automated checks.

## Design verification

The index maps 11 outcomes to 26 detailed requirements. Each requirement owns one sequence diagram and each feature adds three C4 views and a class diagram. The requirement tables retain the imperative wording of the source. L2-013 through L2-015 constrain all data handling. L2-017 through L2-021 apply to every relevant view. L2-024 and L2-025 govern implementation evidence.
