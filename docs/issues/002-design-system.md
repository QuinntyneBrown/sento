# 002 — Browse Sento’s design system

**Status:** Completed · **Type:** Slice · **Journey:** n/a · **Effort:** 1 day

## Goal

Let a reviewer trace components and accessible design choices back to the published screens without a build.

## Dependencies

[HTML mocks](001-html-mocks.md) and the [frame inventory](../designs.md).

## Requirements

Apply [L2-017 through L2-019 and L2-025](../specs/L2.md) to the examples. Export the same light and dark tokens the mocks consume. Check contrast in both themes. Show component states, keyboard guidance and responsive compositions with links back to their evidence.

## Design

[Mock review](../mocks/review.md) and [journey designs](../detailed-designs/README.md).

## Definition of done

- [x] 1. Existing L1/L2 criteria apply. No new product requirement.
- [x] 2. [Journeys](../journeys.md) reviewed. Documentation adds no production completion.
- [x] 3. Reconciled 75 frame IDs against the pinned inventory.
- [x] 4. Verified 148 states and the prior review record.
- [x] 5. Shared kit, export and [browsable reference](../design-system/README.md) complete.
- [x] 6. N/A for new architecture. Static HTML and CSS reuse the existing designs.
- [x] 7. Failing acceptance tests corrected and npm test green.
- [x] 8. Reference published on main. Production statuses unchanged.

## Notes

No Angular project or separate definition-of-done file exists here. Follow this template for the documentation slice. Derived states and dark colors still need design sign-off.
