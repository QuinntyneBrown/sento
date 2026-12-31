# Practice a skill

## Overview

A lesson connects an everyday situation to a skill. An exercise gives ordered actions and a finish condition that a learner can observe without sharing a response.

## Description

**Components and dependencies.** `LessonPage` presents the interaction. `LessonReader.open` maps `Lesson` to `ReadingView`. The [shared contracts](../../README.md) connect this feature to L2-002, L2-010, L2-016.

The reader resolves `/lesson/:id` against the published index. It accepts typed text blocks for objective, example and practice in that order after the title. A related exercise ID resolves to a named link. The exercise view lists skill, purpose, minutes, numbered actions, finish condition and an optional thought prompt. Continue and Add to plan remain active without input. Return restores discovery through the history key.

The release check assigns a distinct original article and exercise to each area. Reviewers compare a body cue with a named feeling, two events with a shared trigger, another person's viewpoint, a pause before a reply and a reflection prompt. The catalogue also supplies two original videos and two guides at minimum. Missing sections or dangling activity links block release. A stale link at runtime opens recovery.

Direct practice opens `/exercise/body-scan/` without a guide. Check the resource tag, stable ID, positive whole minutes, text and nonempty action list before rendering. On failure focus Try again. Retry reads the same resource and moves focus to the title. Finish replaces the button with a local status, leaving plan progress untouched.

**First shell (005).** Native HTML, CSS and JavaScript serve the static reader without a bundler. A Node loopback host maps direct lesson and exercise routes to the shell. A static HTTPS host needs the same two rewrites and same-origin JSON. No deployment runs here. The candidate uses the body cue text from the article and exercise mocks until 004 supplies an admitted pair.

LessonReader checks the catalogue, article and exercise together before rendering the article. Articles and ended videos link directly to the named exercise with the release ID. Explore more returns to discovery without requiring completion. A change of release during navigation or an invalid resource replaces the content with a retry action. Retry reads a fresh snapshot. The reader does not write progress.

**Five examples (011).** The candidate pairs each topic with one direct article and one exercise in the same catalogue. The article repeats the exercise actions in reading order. Reviewers check the example against dated excerpts before admission. For triggers, a single interruption fails review even if the exercise asks for two events. Restore the comparison and check the link and private finish again. The reader handles missing resources through the existing retry view.

**Practice draft (014).** After Finish, Explore more opens discovery. Add to plan opens a [new plan](../../practice/manage-a-plan/README.md) with the validated exercise ID and release. The editor matches both against the catalogue before checking one choice. No answer, goal or progress travels in the link. Cancel returns to practice without a write. Only Save inserts a plan with zero completed exercises. On abort keep the draft, focus Try again and retry the same insert. The shared editor removes the draft parameters after saving. A reload shows the saved plan and a blank editor.

**Acceptance test design.** Each row names a proposed test in `tests/acceptance/practice-a-skill.spec.mjs`. The [test strategy](../../README.md) defines shared fixtures, objects and evidence.

| Test | Given, when, then | Setup and verification |
| --- | --- | --- |
| `L2-004.1` | Given the launch catalogue, when reviewed, then each of five areas has a distinct original article and exercise and at least two distinct original video lessons and two guided plans exist across the catalogue. | Review catalogue manifest against signed originality ledger. Remove each minimum in turn and expect a failed inventory check. |
| `L2-004.2` | Given the five articles, when reviewed against their topics, then one pairs body cues with emotion names, one compares triggers across two events, one explores another perspective, one demonstrates pausing before responding and one uses a reflection prompt. | Review dated article excerpts against the five-part rubric. Reject an example missing the second event. |
| `L2-004.3` | Given any article, when opened directly, then its title, learning objective, worked everyday example, practice instructions and a working link to a related exercise appear in reading order. | LessonPage via each direct URL. Check section order and follow the named activity. |
| `L2-005.1` | Given an exercise, when opened, then it states a skill, purpose, duration in minutes, ordered actions, observable finish condition and optional reflection prompt. | ExercisePage outside a guide. Compare numbered steps and finish line with authored fixture. |
| `L2-005.2` | Given a learner declining reflection, when they finish the actions, then they can continue without entering personal information and can choose to add the exercise to a personal plan. | ExercisePage skips prompt and invokes Add. Check preselected exercise in PlanEditor. |
| `L2-005.3` | Given a standalone lesson, when its end is reached, then a named related activity opens in one action and a return route leads back to discovery. | LessonPage at final section of each format. Activate once and return via discovery link. |

## Requirements

| L2 ID | Refines (L1) | Requirement |
| --- | --- | --- |
| `L2-004` | `L1-002` | Provide a concrete lesson for each skill area. |
| `L2-005` | `L1-002` | Make every exercise usable independently of a plan. |

## Diagrams

### C4 context

The learner uses Sento to practice a skill.

![Practice a skill — C4 context](diagrams/c4-context.png)

### C4 container

The Sento web app accesses lesson bundle through JSON.

![Practice a skill — C4 container](diagrams/c4-container.png)

### C4 component

`LessonPage` delegates `Lesson` processing to `LessonReader`.

![Practice a skill — C4 component](diagrams/c4-component.png)

### Class structure

`Lesson` carries the fields that `LessonReader` uses for this operation.

![Practice a skill — Class structure](diagrams/class-structure.png)

### Curriculum and articles

`L2-004` — The reader resolves a published article before showing the practice link. An unavailable ID leads back to discovery.

![Practice a skill — Curriculum and articles](diagrams/sequence-l2-004.png)

### Practical exercises

`L2-005` — The exercise ends with a choice of plan or discovery. Skipping reflection leaves both routes available.

![Practice a skill — Practical exercises](diagrams/sequence-l2-005.png)

### Launch inventory

Review catalog.json from the same signed snapshot as its resources. The original catalogue binds embedded guide definitions. Resolve card ID, kind and canonical path against signed assets. Match topics to distinct linked exercises with backtracking so overlapping tags cannot inflate coverage or make it order dependent. Compare video bytes, validate guide sequences with the reader and deny approval on any mismatch. Standalone rights packets remain separate from launch review.
