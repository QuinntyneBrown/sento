# 010 — Search within a topic and clear zero results

**Status:** Open · **Type:** Slice · **Journey:** J11 · **Effort:** 2 days

## Goal

Filter by topic and keywords, then clear filters when nothing matches. Search padded mixed-case text over tied titles.

## Dependencies

[009 — Browse a topic and return to the same card](009-browse-a-topic-and-return-to-the-same-card.md)

## Requirements

[L2-003 Search and recovery](../specs/L2.md#l2-003-search-and-recovery)

## Design

[Find material](../detailed-designs/discovery/find-material/README.md)

- HTML states — [library / results](../mocks/pages/library/results.html) · [library / no-results](../mocks/pages/library/no-results.html) · [library / focus](../mocks/pages/library/focus.html)
- Magic Patterns — [library / results](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=fmdyWsRkq7pM2TzQSyPmQr) · [library / no-results](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=wGVbvA9RP5RCV1gC2UtrzF) · [library / focus](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=drMJXfB7hcm9c7niuP2eFF). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`
- Components — [card](../design-system/components/card.html) · [chip](../design-system/components/chip.html) · [text-field](../design-system/components/text-field.html)
- Patterns — [navigation](../design-system/patterns/navigation.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, DiscoveryPage, Card for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially unrelated cards survive the filter. Submit a miss, hear zero once and clear to recover the full list and focus.

### L2-003.1

Given a topic filter, when a query is submitted, then case-insensitive substring matching after trimming outer spaces returns the intersection with that topic, once per item, ordered by title then stable ID.

Submit ` PaUsE ` with empathy selected. Seed equal titles A/B, summary-only and topic-only matches, a duplicate field match and an unrelated result. Compare ordered link targets. Repeat with the topic name.

`npx playwright test tests/acceptance/find-material.spec.mjs -g 'L2-003.1'`

### L2-003.2

Given a blank or whitespace query, when submitted, then all items in the current topic or the full catalogue without a filter appear.

Submit empty then three spaces with and without empathy. Compare complete ID sets.

`npx playwright test tests/acceptance/find-material.spec.mjs -g 'L2-003.2'`

### L2-003.3

Given zero matches, when results appear, then an announced zero count and clear-all action appear and clearing restores the full catalogue and search focus.

Submit `zz404`. Observe status once, clear filters and check full count and focused textbox.

`npx playwright test tests/acceptance/find-material.spec.mjs -g 'L2-003.3'`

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

Parent — [003 — Publish a first lesson and practice it](003-publish-a-first-lesson-and-practice-it.md). J11 in [journeys](../journeys.md) — Search the catalogue. Block completion on missing prerequisite evidence or an unresolved acceptance failure.
