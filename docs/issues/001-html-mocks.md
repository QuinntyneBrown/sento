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
