# 008 — Block releases with incomplete rights

**Status:** Blocked · **Type:** Slice · **Journey:** J22 · **Effort:** 2 days

## Goal

Check authorship, permissions and credits, then correct blocked assets before publishing. Run an isolated candidate through the maintainer gate.

## Dependencies

[007 — Show credits where permission requires them](007-show-credits-where-permission-requires-them.md)

## Requirements

[L2-016 Rights and provenance](../specs/L2.md#l2-016-rights-and-provenance)

## Design

[Release material](../detailed-designs/publication/release-material/README.md)

- HTML states — [publisher / default](../mocks/pages/publisher/default.html) · [publisher / corrected](../mocks/pages/publisher/corrected.html) · [publisher / success](../mocks/pages/publisher/success.html)
- Magic Patterns — [publisher / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=d4jSa9a2E6LeXEkWnz1rwC). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`
- Components — [table](../design-system/components/table.html) · [badge](../design-system/components/badge.html)
- Patterns — [tables](../design-system/patterns/tables.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, PublisherPage for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially expired evidence can pass. Keep the live digest unchanged on denial, repair the named asset, revalidate and promote the complete candidate atomically.

### L2-016.3

Given missing evidence, expired permission or absent required credit, when release checks run, then publication is blocked with the offending asset ID until corrected.

Omit proof, expire a grant and hide credit separately. Check blocking ID then green decision on corrected candidate.

`npx playwright test tests/acceptance/release-material.spec.mjs -g 'L2-016.3'`

Write each named case first. Confirm red on the missing outcome, fix setup errors or investigate unexpected passes before coding, then make the smallest passing change. Rerun, refactor and record green results and regressions under the [execution contract](implementation-plan.md).

## Definition of done

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing and `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated and pushed to `main`

## Verification

The L2-016.3 command above ran [the release spec](../../tests/acceptance/release-material.spec.mjs). Baseline `847ed88` admitted C1 with missing proof, expired permission or a hidden footer. All 12 cases expected exit 1 and received 0. The same failures reproduced after integrating 006. The first browser rerun exposed rejection of the preview form's empty query and a missing same-origin header on approval. Both forms now work with origin checks intact.

After integrating 007 at `80cb740`, the gate also admitted signed attempts to waive or move LAND-01's required credit. Both now fail with its ID. The test checks the corrected grant after each denial. This restricted CLI check reads signed records unavailable to the browser.

All 13 cases passed with the 005 mock pair from `5594b8f` and the 007 resize. The 12 browser cases use AppShell, RecoveryPanel and PublisherPage on loopback at 390 × 844 touch and 1440 × 900 in both themes. They inspect the footer, verify the blocked ID, correct and preview, reintroduce the fault at approval and verify the old pointer survives. A second correction promotes all files and the manifest together. The promoted image and caption render in the lesson. Temporary test signatures and synthetic authorship establish no publication rights.

Regression checks passed with `npm test` (3 viewer tests) and `npx playwright test` (72 tests). Mock coverage passed for 148 states, design coverage for 63 pages and contrast for 192 pairs. The Sento canvas lists Publisher review, Media credits and Brand assets. The corrected and success states derive from the publisher frame. The console uses the shared tokens and components. No Angular project or build script exists.

The work followed implementing-issues, implementing-incrementally, engineering-requirements, writing-html-mocks, extracting-design-systems and writing-software-design-documents. The implementation plan and issue checklist supply the completion rules.

**Remaining evidence.** Issue 007 still needs the approved 005 lesson with its actual attribution. Obtain the approved files, manifest, signed rights ledger, detached signature, independent reviewer key and restricted proof directory described in the [release design](../detailed-designs/publication/release-material/README.md). Verify authorship and the rendered credit with the reviewer, run the strict gate on that isolated candidate and repeat the browser and regression checks. Attach editorial and accessibility review before closing the epic item. No deployment took place.

## Notes

Parent — [003 — Publish a first lesson and practice it](003-publish-a-first-lesson-and-practice-it.md). J22 in [journeys](../journeys.md) — Publish approved lessons. Block completion on missing prerequisite evidence or an unresolved acceptance failure.

## Local integration after 6f21adf

The packet test initially lacked a generator. The strict command rejects an empty signature and identifies all three incomplete assets even with a temporary test signature. Repeat with independently verified evidence.

See [review instructions](../../README.md#prepare-the-first-pair-for-review).
Run `npx playwright test tests/acceptance/release-material.spec.mjs tests/acceptance/practice-a-skill.spec.mjs`, then `npm run readiness` and `npm test`. This entry supersedes earlier integration notes for development only.

## Match the publisher mocks

Publisher review now follows the seven publisher mocks at 390 and 1440 in both
themes. Each asset has its own card with creator, permission or source, and
credit. One blocked asset explains itself on its card. Several blocked assets
share one alert that names them all. The blocked card says whether permission is
expired, recorded or missing its evidence.

The review waits when no submission has arrived and offers Retry when the store
can't be read. Neither state shows an approval button. L2-016.3 covers both, and
the version and approval checks are unchanged. The inventory digest is now the
title of the asset summary.
