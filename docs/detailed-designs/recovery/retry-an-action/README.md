# Retry an interrupted action

## Overview

A pending action is a read or change whose outcome remains unresolved. Retry repeats its intent within the current view. Only confirmed writes count as saved progress.

## Description

**Components and dependencies.** `RecoveryPanel` presents the interaction. `RetryController.retry` maps `PendingAction` to `Outcome`. The [shared contracts](../../README.md) connect this feature to L2-003, L2-006–L2-014.

The controller distinguishes loading, ready, unavailable and retryable failure. A request generation number suppresses late responses after navigation. A catalogue failure removes the spinner and keeps filters. A missing lesson offers discovery and the originating outline. Video failure exposes transcript and retry. Caption and transcript errors name the affected track and retry only that request.

Storage exceptions and transaction aborts keep the previous durable state and the proposed change in memory. Retry reuses the same target ID and desired state, checks the current record and accepts an already applied result once. A conflicting edit offers reload before reapplication. The view keeps the alert visible and disables retry while the write runs. It clears the error on transaction completion. A second activation cannot start another write. On abort, focus returns to retry. Explain how to allow storage or free up space. A check sets the intended Boolean value and a confirmed deletion targets the original plan key.

The decoder checks key types, allowed fields, limits, unique IDs and Boolean states per record. It separates invalid rows without echoing their contents. A missing catalogue item alone does not imply corruption. Valid plans remain selectable. Discard requires a confirmation bound to the affected key and a fresh read before deletion.

On the personal plans page, each warning retains its own snapshot in memory. Cancel and Escape return focus to its opener. Discard compares the saved row with the snapshot under the write lock. A replacement requires a fresh review. Denial or abort leaves the dialog open for another confirmation. Only a committed discard removes the warning and focuses the status message.

**Acceptance test design.** Each row names a proposed test in `tests/acceptance/retry-an-action.spec.mjs`. The [test strategy](../../README.md) defines shared fixtures, objects and evidence.

| Test | Given, when, then | Setup and verification |
| --- | --- | --- |
| `L2-020.1` | Given an interrupted catalogue request, when loading fails, then an accessible error replaces the loading indicator and retry after reconnection restores the same query and topic. | Abort catalogue fetch with active empathy filter and search. Restore route and retry. Compare matching titles. |
| `L2-020.2` | Given an unknown lesson link, when opened, then an unavailable message offers discovery and a route back to the originating plan without marking completion. | Use missing step ID in G. Check both escape links and unchanged outline count. |
| `L2-020.3` | Given media failure, when playback cannot start, then a message offers the transcript and retry and successful retry restores playback without leaving the lesson. | Fail first video request. Read transcript, restore route and retry in place. Check advancing time. |
| `L2-020.4` | Given an unavailable transcript or caption track, when requested, then the affected alternative is identified and retry after restoration works without clearing progress. | Fail each text file independently after one G check. Restore and retry. Check cue or paragraph and retained count. |
| `L2-021.1` | Given storage denied or full, when creating, updating or deleting, then no success is reported, prior saved data remains intact and the pending change remains available for retry in the current view. | Inject denial and quota aborts separately for create, edit, check and delete. Inspect old record and pending UI. |
| `L2-021.2` | Given restored storage, when retry succeeds, then exactly one change persists across reload and the error clears. | Restore adapter for each previous case. Retry twice and compare one durable mutation after reload. |
| `L2-021.3` | Given a malformed saved record, when opening plans, then valid records remain usable, the affected record is flagged without exposing raw data and discarding it requires confirmation. | Seed invalid Boolean beside Q. Open Q, cancel discard then confirm. Check only damaged key disappears. |

## Requirements

| L2 ID | Refines (L1) | Requirement |
| --- | --- | --- |
| `L2-020` | `L1-009` | Preserve context during catalogue, lesson and playback failures. |
| `L2-021` | `L1-009` | Keep the target and intended change in the current view until the transaction completes or the learner cancels. Explain how to restore storage. Repeated retry activations must commit at most one mutation and preserve unrelated records. |

## Diagrams

### C4 context

The learner uses Sento to retry an interrupted action.

![Retry an interrupted action — C4 context](diagrams/c4-context.png)

### C4 container

The Sento web app accesses resource and plan adapters through HTTPS and IndexedDB.

![Retry an interrupted action — C4 container](diagrams/c4-container.png)

### C4 component

`RecoveryPanel` delegates `PendingAction` processing to `RetryController`.

![Retry an interrupted action — C4 component](diagrams/c4-component.png)

### Class structure

`PendingAction` carries the fields that `RetryController` uses for this operation.

![Retry an interrupted action — Class structure](diagrams/class-structure.png)

### Missing and unreachable resources

`L2-020` — A retry targets the failed resource. The controller ignores responses from earlier views.

![Retry an interrupted action — Missing and unreachable resources](diagrams/sequence-l2-020.png)

### Failed writes and damaged records

`L2-021` — Retry compares the requested change with saved state. An abort retains the proposed change.

![Retry an interrupted action — Failed writes and damaged records](diagrams/sequence-l2-021.png)

### Revision recovery across tabs

A removal notification carries no learner data. Re-read the list after either
kind of committed removal. Keep an unrelated editor's failed intent and retry
control intact. Reset an editor whose target disappeared. Compare the complete
IndexedDB snapshot inside the retry transaction, including unexpected fields
whose value is undefined. A changed row must survive for explicit review.

### Refresh filtered results

Local searches keep working from the loaded index. Refresh results requests
only the public catalogue. Keep the input mounted and freeze the controls
during refresh and retry. On success reapply the live query and selected
topic to the validated replacement index. Retain public matching IDs for
Back when a fresh document has no query text. Never persist the search term.
A missing guided step offers Explore lessons and its outline without a write.
