# 001 — Review every Sento interface from disk

**Status:** Completed · **Type:** Slice · **Journey:** n/a · **Effort:** 1 day

## Goal

Give reviewers a navigable, offline version of the learner, publisher and service screens with keyboard access, failure and recovery examples, and both themes.

## Dependencies

[Design inventory](../designs.md) and [project brief](../project-brief.md).

## Requirements

The [matrix](../mocks/README.md) maps the visible portions of [L2](../specs/L2.md) to individual files. Every linked frame must be accounted for. The keyboard paths must reach the named lesson, recover search and media, validate a draft, announce outcomes and return focus after dismissal.

## Design

[Journey specifications](../detailed-designs/README.md) and [review record](../mocks/review.md).

## Definition of done

- [x] 1. Existing [L1](../specs/L1.md) and L2 reviewed. No product scope change.
- [x] 2. [Journeys](../journeys.md) reviewed. Production completion percentages stay unchanged.
- [x] 3. Magic Patterns source and frame IDs reconciled.
- [x] 4. HTML states, responsive review, gallery and matrix complete.
- [x] 5. Shared tokens consumed. Production design-system extraction is a separate handoff.
- [x] 6. Existing detailed designs used. No new application architecture.
- [x] 7. Acceptance failures reproduced and corrected. Run the mock suite and npm test before publication.
- [x] 8. Mock slice complete for main. Application requirement statuses remain open.

## Notes

The checkout has no separate definition-of-done document. This checklist follows the issue template. Angular implementation, deployment and application acceptance are outside this static review.

## Differences that need the owner

The candidate now differs from the mocks only where two sources disagree or a
decoded video frame stands in for vector art. None of these has an owner
decision yet. The app follows the middle column until one is recorded here.

| Mock | The app follows | To match the mock instead |
|---|---|---|
| [Library](../mocks/pages/library/default.html), [guides](../mocks/pages/guides/default.html) and Listen with care [outlines](../mocks/pages/outline/empathy.html) print 21 min above steps that add up to 20 | L2-008.1, a total equal to its steps | Correct the mocks to 20, or give one step another minute |
| [Library](../mocks/pages/library/default.html) and [editor](../mocks/pages/editor/default.html) keep form actions on one line below 576 px | L2-017.2, a single column | Exempt short form actions from L2-017.2 |
| Dark [placeholder text](../mocks/pages/library/default.html) measures 2.87:1 | L2-019.1, at least 4.5:1 | Lighten the colour in the mocks |
| [Article, mobile](../mocks/pages/article/mobile.html) omits the picture credit | [Article, default](../mocks/pages/article/default.html) and L2-016.2 | Add the credit to the mobile mock |
| [Plan, mobile](../mocks/pages/plan/mobile.html) omits In progress | [Plan, default](../mocks/pages/plan/default.html) | Use one label in both mocks |
| [Plan, error](../mocks/pages/plan/error.html) underlines its return link | [Plans, error](../mocks/pages/plans/error.html) | Use one style in both mocks |
| [Video, paused](../mocks/pages/video/paused.html) drops the speaker from the caption that [playing](../mocks/pages/video/playing.html) shows | L2-007.1, speaker changes in captions | Add Guide to the paused mock |
| [Video, restored](../mocks/pages/video/restored.html) shows the 1:30 caption at 0:00 | L2-007.1, captions in time with the sound | Move the mock to 1:30 |
| [Credits](../mocks/pages/credits/default.html) have no release disclosure | The required disclosure when opened from an example video | Add it to the mock |
