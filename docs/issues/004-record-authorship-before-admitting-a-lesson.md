# 004 — Record authorship before admitting a lesson

**Status:** Blocked · **Type:** Slice · **Journey:** J22 · **Effort:** 1 day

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

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. N/A — The build ledger compares files before any view exists.
- [x] 4. N/A — The build ledger compares files before any view exists.
- [x] 5. N/A — The build ledger compares files before any view exists.
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing and `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated and pushed to `main`

## Verification

The L2-016.1 command above initially returned 0 for a synthetic A1 with its author removed. The baseline used npm's optional script lookup because there was no release check. The test now invokes the required script directly. The rerun passed with exit 1 and A1 in the diagnostic, then exit 0 after restoring the author. The signed synthetic A1/E1 pair and C1 caption cover missing fields, duplicates, both directions of reconciliation, signature mismatch, altered bytes and recovery. A separate red check caught an unnecessary lesson-author requirement on a caption. It passed after distinguishing supporting media.

Regression checks passed with `npm test` (3 viewer tests) and `npx playwright test` (30 tests). No application build script exists. The release design's five diagrams rendered successfully. This Node.js check runs without Angular, a page or a deployment.

**Blocked on editorial evidence.** No approved body-cue pair, reviewer-signed inventory or trusted reviewer key was supplied. The test key is temporary and grants no release approval. Supply the approved files, manifest, restricted ledger, detached signature and independently trusted reviewer public key. Run the [inventory command](../detailed-designs/publication/release-material/README.md) on that candidate and compare the authors, sources, rights references and credits with the review before closing 004. Repeat on integration with 005. Visible attribution and grant validity belong to 007 and 008.

## Notes

Parent — [003 — Publish a first lesson and practice it](003-publish-a-first-lesson-and-practice-it.md). J22 in [journeys](../journeys.md) — Publish approved lessons. Block completion on missing prerequisite evidence or an unresolved acceptance failure.

## Local integration after 6f21adf

The draft inventory maps the existing original pair and example art to exact bytes. Independent authorship verification and a signed inventory remain required.

See [review instructions](../../README.md#prepare-the-first-pair-for-review).
Run `npx playwright test tests/acceptance/release-material.spec.mjs tests/acceptance/practice-a-skill.spec.mjs`, then `npm run readiness` and `npm test`. This entry supersedes earlier integration notes for development only.
