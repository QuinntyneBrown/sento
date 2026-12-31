# 004 — Record authorship before admitting a lesson

**Status:** Open · **Type:** Slice · **Journey:** J23 · **Effort:** 1 day

## Goal

Check authorship, permissions and credits, then correct blocked assets before publishing. Compare the first article and exercise with the signed inventory.

## Dependencies

None. The verified [mocks](001-html-mocks.md) and [design system](002-design-system.md) are available.

## Requirements

[L2-016 Rights and provenance](../specs/L2.md#l2-016-rights-and-provenance)

## Design

[Release material](../detailed-designs/publication/release-material/README.md)

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Removing an author currently leaves the candidate eligible. Restore the author and require an exact two-way match.

### L2-016.1

Given a candidate release, when assets are reconciled with the inventory, then each has an identifier, creator, original source, rights basis, evidence reference and required credit and each original lesson has authorship recorded.

Compare build inventory with ledger both ways. Remove one author and check lesson ID in rejection.

`npx playwright test tests/acceptance/release-material.spec.mjs -g 'L2-016.1'`

Write each named case first. Confirm red on the missing outcome, fix setup errors or investigate unexpected passes before coding, then make the smallest passing change. Rerun, refactor and record green results and regressions under the [execution contract](implementation-plan.md).

Non-browser scope — The build ledger compares files before any view exists. Use the Playwright test runner without a page fixture.

## Definition of done

- [ ] 1. L1/L2 requirements added or updated
- [ ] 2. Journeys updated at start
- [ ] 3. N/A — The build ledger compares files before any view exists.
- [ ] 4. N/A — The build ledger compares files before any view exists.
- [ ] 5. N/A — The build ledger compares files before any view exists.
- [ ] 6. Detailed design written
- [ ] 7. Acceptance tests written and failing, then passing and `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated and pushed to `main`

## Notes

Parent — [003 — Publish a first lesson and practice it](003-publish-a-first-lesson-and-practice-it.md). J23 in [journeys](../journeys.md) — Publish approved lessons. Block completion on missing prerequisite evidence or an unresolved acceptance failure.
