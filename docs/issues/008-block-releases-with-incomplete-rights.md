# 008 — Block releases with incomplete rights

**Status:** Open · **Type:** Slice · **Journey:** J23 · **Effort:** 2 days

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

- [ ] 1. L1/L2 requirements added or updated
- [ ] 2. Journeys updated at start
- [ ] 3. Magic Patterns design confirmed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [ ] 6. Detailed design written
- [ ] 7. Acceptance tests written and failing, then passing and `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated and pushed to `main`

## Notes

Parent — [003 — Publish a first lesson and practice it](003-publish-a-first-lesson-and-practice-it.md). J23 in [journeys](../journeys.md) — Publish approved lessons. Block completion on missing prerequisite evidence or an unresolved acceptance failure.
