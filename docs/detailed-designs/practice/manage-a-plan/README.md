# Manage a personal plan

## Overview

A personal plan pairs a learner's goal with chosen exercises. A draft holds unsaved choices. Each plan has a local identity independent of goal text.

## Description

**Components and dependencies.** `PlanEditor` presents the interaction. `PlanService.save` maps `PersonalPlan` to `PlanResult`. The [shared contracts](../../README.md) connect this feature to L2-005, L2-013–L2-014, L2-021.

The editor creates one random plan ID per new draft. Add from a lesson passes an exercise ID to a preselected draft or merges it into a selected existing plan. The editor trims the goal and counts Unicode code points with a string iterator. It accepts 1 through 200 and at least one distinct published exercise. Invalid fields reference inline errors. The first receives focus while other values remain.

The candidate at `/plans` loads the active catalogue and validates each exercise with the reader. The editor keeps a draft in memory. The `personal` store keys each record by draft UUID. An insert uses `add` to protect existing keys. A denial leaves the draft available for retry. The list reads committed records on reload.

The lesson chooser receives the validated exercise from the reader. It lists valid personal records by ID and labels duplicate choices “Already added”. Create new plan starts a separate draft with that exercise checked once. Closing the chooser restores focus to Add to plan. Cancelling a draft preserves the release and the entry path so direct practice keeps its one-step draft link.

On selection, read the same key again inside one write transaction. Append one unfinished item only if the snapshot still matches. A concurrent identical addition needs no write. A changed or deleted plan requires a fresh choice. On denial or abort keep the destination and focus Try again. After commit, open the changed plan and announce “Exercise added once.” Back returns to the practice.

The service coalesces concurrent submits by draft ID. A transaction inserts once or replaces the expected record. Edits intersect completed IDs with retained choices and initialize additions as unfinished. Cancel drops the draft. The list numbers plans in IndexedDB key order. My plans, the editor and an open plan are separate views of `/plans`. The list shows guided and personal progress. Each Open plan button replaces it with that plan’s exercise states, Edit plan and Delete plan. A saved draft opens its plan and announces the result. The editor keeps the original record apart from the form. It reads the key again inside the write transaction and rejects a missing or changed record before replacement. A retry repeats this check. Cancel returns focus to the original plan. A restart reads each plan independently.

The open plan compares the goal and ordered ID/flag pairs inside a personal store transaction. An identical result needs no write. On conflict the plan offers Refresh. On denial or abort Retry update repeats the same desired state. Review links open the corresponding exercise. Create another plan opens an empty draft.

From a lesson or exercise, My plans opens the saved list. Each open plan offers a Review link beside every completion checkbox. Only the public exercise ID travels in the link. Returning through My plans reads committed flags again. Finishing practice alone never changes them.

Each explicit check sets a Boolean by exercise ID. The summary displays done count, total and `round(100 × done / total)`. Equality of counts alone shows Create another plan. Removing a check clears completion after commit. Failed edits retain the draft for retry.

**Acceptance test design.** Each row names a proposed test in `tests/acceptance/manage-a-plan.spec.mjs`. The [test strategy](../../README.md) defines shared fixtures, objects and evidence.

| Test | Given, when, then | Setup and verification |
| --- | --- | --- |
| `L2-010.1` | Given a new draft, when a trimmed goal of 1 through 200 Unicode code points and at least one distinct published exercise are saved, then one plan appears with that goal, selected exercises and zero completed. | PlanEditor saves padded single symbol and 200 supplementary characters separately with E1. Check trimmed goal and zero count. |
| `L2-010.2` | Given a blank goal, 201 code points or no exercises, when saving, then the first invalid field receives focus, each invalid field has a linked explanation, valid input remains and no plan is created. | Submit spaces, 201 emoji, empty selection and combined errors. Check focus, descriptions, preserved valid fields and unchanged list. |
| `L2-010.3` | Given a corrected draft with repeated selection of one exercise, when saved twice in quick succession, then one plan with one copy of that exercise exists. | Correct the blank draft, select E1 twice and double-submit. Count one row and one item after reload. |
| `L2-010.4` | Given an exercise opened from a lesson, when add to plan is chosen, then the learner can start a preselected draft or add it once to an existing plan. | ExercisePage opens E2 from article. Test new draft then add twice to P. Check one E2 per target. |
| `L2-011.1` | Given three exercises, when one is marked done twice, then progress reads 1 of 3 and 33 percent using nearest whole percent. | Set E1 true twice in P with E1–E3. Check count and percentage together. |
| `L2-011.2` | Given all three done, when the last is unchecked, then completion clears and progress reads 2 of 3 and 67 percent after reload. | Uncheck E3 from full P and reload. Check incomplete badge and rounded summary. |
| `L2-011.3` | Given the last outstanding exercise, when marked done, then the plan shows 100 percent, review and create-another actions and other plans remain unchanged. | Finish P with Q open in another view. Check both completion actions and unchanged Q. |
| `L2-012.1` | Given two plans with identical goals, when the browser restarts with storage intact, then both are separately selectable and each shows its own exercise states. | Create P and Q with equal titles and different checks. Restart and open each by list position. |
| `L2-012.2` | Given a plan with one completed and one unfinished item, when the unfinished item is replaced and the goal edited, then the retained item stays complete, the replacement starts incomplete and the new goal survives reload. | Edit P retaining done E1 and replacing E2 with E3. Reload and compare title and checkboxes. |
| `L2-012.3` | Given an edit removing the last item, when save is attempted, then the minimum selection error appears and cancelling restores the saved plan unchanged. | Remove sole E1, save then cancel. Reopen P and compare with original. |

## Requirements

| L2 ID | Refines (L1) | Requirement |
| --- | --- | --- |
| `L2-010` | `L1-005` | Let learners combine a goal and selected exercises. |
| `L2-011` | `L1-005` | Show counts and percentage for each personal plan. |
| `L2-012` | `L1-005` | Keep saved goals and practice choices editable. |

## Diagrams

### C4 context

The learner uses Sento to manage a personal plan.

![Manage a personal plan — C4 context](diagrams/c4-context.png)

### C4 container

The Sento web app accesses exercise list and plans through JSON and IndexedDB.

![Manage a personal plan — C4 container](diagrams/c4-container.png)

### C4 component

`PlanEditor` delegates `PersonalPlan` processing to `PlanService`.

![Manage a personal plan — C4 component](diagrams/c4-component.png)

### Class structure

`PersonalPlan` carries the fields that `PlanService` uses for this operation.

![Manage a personal plan — Class structure](diagrams/class-structure.png)

### Personal plan creation

`L2-010` — The service validates the goal and selection before insertion. Invalid input stays in the draft.

![Manage a personal plan — Personal plan creation](diagrams/sequence-l2-010.png)

### Progress accounting

`L2-011` — A check sets one desired state. A failed commit leaves the previous percentage visible.

![Manage a personal plan — Progress accounting](diagrams/sequence-l2-011.png)

### Revisit and revise

`L2-012` — An edit carries forward checks only for retained items. Cancel discards the proposed revision.

![Manage a personal plan — Revisit and revise](diagrams/sequence-l2-012.png)
