# 010 — Search within a topic and clear zero results

**Status:** Blocked · **Type:** Slice · **Journey:** J10 · **Effort:** 2 days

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

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing and `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated and pushed to `main`

## Verification

Use `node tools/candidate.mjs` and open [Explore](http://127.0.0.1:4322/explore). The three commands above run [find-material.spec.mjs](../../tests/acceptance/find-material.spec.mjs) at 390 × 844 touch and 1440 × 900 desktop in light and dark. DiscoveryPage uses the shared AppShell, Card and RecoveryPanel. Touch submits with the button and desktop uses Enter.

| Criterion | Observed before implementation | Passing rerun |
| --- | --- | --- |
| L2-003.1 | The isolated browse fixture returned six cards for padded mixed-case pause. On the shared topic page, Ask a question survived. | 4/4. The three release-pinned targets include a summary match and tied titles in ID order. The dual-tag guide also matches part of its second topic name. |
| L2-003.2 | Blank submission in the isolated fixture reset empathy and showed two unrelated cards. | 4/4. After a narrower search, empty and three-space submissions restore all four empathy or all six catalogue links. |
| L2-003.3 | The miss initially returned six results. The integrated page retained four, then reported zero without the recovery hint. | 4/4. One status mutation reports zero. Clear all restores six targets, count, All topics and focus on the empty field. |

The first runs used a temporary topic-only host while 009 was absent. Repeated on the shared candidate after the topic controls and release-pinned cards landed. A separate check against the ten-item 011 candidate matched an empathy summary, restored both topic items on whitespace and recovered all ten after a miss. Results, miss and cleared states fit at eleven widths from 320 to 1440 in both themes.

Magic Patterns confirmed Search matches, No matches and Focus on search in the Sento learner experience. Reviewed the three existing mocks on both devices and themes. Mock and design-system checks returned no errors or warnings. All 192 contrast checks passed. The status check observes browser updates. Screen reader speech and editorial approval remain separate reviews.

Used implementing-issues, implementing-incrementally, engineering-requirements, writing-html-mocks, extracting-design-systems and writing-software-design-documents. The native browser app runs directly without Angular or a build step. No browser exemptions apply.

After integrating 011 at `30f2e22`, `npm test` passed 3 viewer checks, `npx playwright test tests/acceptance` passed 83 cases and `npx playwright test` passed all 112.

**Pending 009.** Repeat the browser suite with the completed browse and return journey before closing this slice.

## Notes

Parent — [003 — Publish a first lesson and practice it](003-publish-a-first-lesson-and-practice-it.md). J10 in [journeys](../journeys.md) — Search the catalogue. Block completion on missing prerequisite evidence or an unresolved acceptance failure.

## Integrated development check after edf77a3

The 390 light summary search found the correct article but the missing reader link prevented return. A padded mixed-case search for “meeting” in Name emotions now survives both reader return and Explore more after private practice. A miss followed by Clear all restores 12 cards and search focus. Only the public card destination is added to navigation state.

The new return checks passed on 390 touch and 1440 desktop in both themes.
Run `npx playwright test tests/acceptance/find-material.spec.mjs tests/acceptance/practice-a-skill.spec.mjs`,
then `npm run readiness` and `npm test`. The [local walkthrough](../../README.md#local-development)
uses synthetic data. Repeat with admitted material and independent accessibility and device reviews before sign-off.

## Embedded guide integration after b95228b

On the 390 light candidate, `npx playwright test tests/acceptance/find-material.spec.mjs -g '390 light.*(search embedded|browse all five)'` failed before the repair. Searching for Know your signals returned no results. Verify both titles, padded uppercase queries under Name emotions, objectives and filtered Back. The article and guide sharing empathy must match independently.

The integrated cases now pass on 390 touch and 1440 desktop in both themes. Explore indexes 12 resources and two validated plans. Isolated discovery tests retain their separate flat catalogue. Rerun the discovery and practice commands above plus the guided and restart suites, full readiness and viewer checks. Development evidence only. Existing approval dependencies remain open.

## Space below an empty search

A search without matches keeps the 16 px its empty list adds in the
[no results mock](../mocks/pages/library/no-results.html). It shows only where
the content is taller than the window, as at 320 px.
