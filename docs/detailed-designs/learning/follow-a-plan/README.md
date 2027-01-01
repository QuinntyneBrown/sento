# Follow a guided plan

## Overview

A guide orders published steps around an objective. A step identifies one occurrence of a lesson or exercise within that guide. Resume selects the first unfinished occurrence.

## Description

**Components and dependencies.** `OutlinePage` presents the interaction. `GuideSession.resume` maps `Guide` to `StepView`. The [shared contracts](../../README.md) connect this feature to L2-004–L2-007, L2-013, L2-021.

The outline at `/guides/:id` joins step resource IDs to cards, sums minutes and lists positions. A release validator checks unique step IDs, at least three steps, all three formats and collective lesson and exercise coverage for each topic. Stable occurrence IDs distinguish repeated resources. The first start commits an empty completion set after the storage notice and opens step one.

The session keys completion by guide ID and step ID. A set operation writes the requested Boolean in one transaction. The view derives count from distinct checked steps and displays position, total and Outline. After commit a named link advances one position. Resume scans from the beginning after reload. A full set exposes review and personal creation. Reading keeps the set intact. Unchecking restores the gap. Missing resources preserve the outline and prior checks.

**Acceptance test design.** Each row names a proposed test in `tests/acceptance/follow-a-plan.spec.mjs`. The [test strategy](../../README.md) defines shared fixtures, objects and evidence.

| Test | Given, when, then | Setup and verification |
| --- | --- | --- |
| `L2-008.1` | Given a guided plan, when previewed, then it lists its objective, total minutes equal to the step estimates and at least three ordered steps including an article, video and exercise. | OutlinePage for G and H. Sum fixture durations independently and check ordered formats. |
| `L2-008.2` | Given the full set of guided plans, when their steps are compared with the curriculum, then every one of the five skill areas has a lesson and a practical exercise in at least one plan. | Join both outlines to topic pairs. Remove one topic exercise from all guides and expect rejection. |
| `L2-008.3` | Given a new plan, when started, then the first step opens with position, total and a route to the outline. | Start G in empty profile. Check first title and position then return to outline. |
| `L2-008.4` | Given a nonfinal step, when marked complete, then the count increases once and a named next action opens the next step in order. | Complete G step one and activate named step two. Check new position and one checkmark. |
| `L2-009.1` | Given two plans sharing a lesson, when it is completed twice in one plan and the browser reopens, then only that plan counts it once and resume opens its earliest unfinished step. | Start G and H. Repeat G check and relaunch persistent profile. Check G resumes at step two and H at one. |
| `L2-009.2` | Given all steps finished, when the outline opens, then it shows the full count, completion, review links and an action to start a personal plan. | Finish G. Follow every review link then open personal creation. |
| `L2-009.3` | Given a finished plan, when one step is reopened for reading, then progress stays complete until explicitly unchecked and resume then targets that step. | Review finished G step two then uncheck. Compare summary before and after and resume at two. |

## Requirements

| L2 ID | Refines (L1) | Requirement |
| --- | --- | --- |
| `L2-008` | `L1-004` | Present a curated path with a clear destination. |
| `L2-009` | `L1-004` | Persist independent step states for each guided plan. |

## Diagrams

### C4 context

The learner uses Sento to follow a guided plan.

![Follow a guided plan — C4 context](diagrams/c4-context.png)

### C4 container

The Sento web app accesses guide and progress through JSON and IndexedDB.

![Follow a guided plan — C4 container](diagrams/c4-container.png)

### C4 component

`OutlinePage` delegates `Guide` processing to `GuideSession`.

![Follow a guided plan — C4 component](diagrams/c4-component.png)

### Class structure

`Guide` carries the fields that `GuideSession` uses for this operation.

![Follow a guided plan — Class structure](diagrams/class-structure.png)

### Guided sequences

`L2-008` — Start records the guide before opening the first step. A failed start leaves the preview intact.

![Follow a guided plan — Guided sequences](diagrams/sequence-l2-008.png)

### Resume guided learning

`L2-009` — The session scans checks within one guide. A complete guide opens review instead of a new step.

![Follow a guided plan — Resume guided learning](diagrams/sequence-l2-009.png)

## Candidate integration

The candidate catalogue embeds two guide definitions alongside the lesson cards.
Each occurrence has a stable ID independent of its position. The reader resolves
`/guides/:id/:step` within the pinned release and renders the existing lesson,
player or practice view. The list and outline use the same validated join.
The development clips round up to one minute each. Review that difference
against the pinned frames before release. The plans share Take one breath, which
the independent progress check uses. A saved step that a newer catalogue no
longer lists is ignored, so progress on the remaining steps survives.

Store only checked occurrence IDs under the guide key. Absence means unstarted.
Read and modify that set inside one IndexedDB transaction. Never replace a
malformed record or overwrite an existing set on a repeated start. Render
success only on transaction completion. A failed mutation keeps its original
intent available for retry and leaves the last confirmed count visible.
