# 009 — Browse a topic and return to the same card

**Status:** Open · **Type:** Slice · **Journey:** J10 · **Effort:** 2 days

## Goal

Compare formats and durations, open a lesson and return to results. Use the five-topic fixture with overlapping tags.

## Dependencies

[006 — Practice privately without writing an answer](006-practice-privately-without-writing-an-answer.md)

## Requirements

[L2-002 Topic catalogue](../specs/L2.md#l2-002-topic-catalogue)

## Design

[Find material](../detailed-designs/discovery/find-material/README.md)

- HTML states — [library / topic](../mocks/pages/library/topic.html) · [library / long](../mocks/pages/library/long.html) · [article / default](../mocks/pages/article/default.html)
- Magic Patterns — [library / topic](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=iCJ9w5N5jgWo7D9fFDjcdN) · [library / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=g2jPmEyc41eLXj3HJZGpzP) · [article / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=smFhTJTozQatXLprH7jMXq). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`
- Components — [card](../design-system/components/card.html) · [chip](../design-system/components/chip.html) · [text-field](../design-system/components/text-field.html) · [breadcrumb](../design-system/components/breadcrumb.html) · [link](../design-system/components/link.html)
- Patterns — [navigation](../design-system/patterns/navigation.html) · [content](../design-system/patterns/content.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, DiscoveryPage, Card, LessonPage for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially Back loses focus. Show a safe empty list for a topic without matches, switch to a populated topic and restore focus even after pagination.

### L2-002.1

Given the five areas in L2-004, when the learner selects each topic, then its heading and results include every published item tagged with it and exclude unrelated items.

DiscoveryPage with five topic sets and a dual-tag card. Compare visible titles with an independent fixture list.

`npx playwright test tests/acceptance/find-material.spec.mjs -g 'L2-002.1'`

### L2-002.2

Given a result, when inspected, then it identifies title, format, topic and estimated minutes and opens the matching resource.

Card.open on every format. Compare metadata with fixture and destination heading with card title.

`npx playwright test tests/acceptance/find-material.spec.mjs -g 'L2-002.2'`

### L2-002.3

Given a selected topic, when the learner opens an item and goes back, then the topic, result set and focus on the originating item are restored.

Card.open on second match then Back. Check ordered titles and focused link.

`npx playwright test tests/acceptance/find-material.spec.mjs -g 'L2-002.3'`

Write each named case first. Confirm red on the missing outcome, fix setup errors or investigate unexpected passes before coding, then make the smallest passing change. Rerun, refactor and record green results and regressions under the [execution contract](implementation-plan.md).

## Definition of done

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [ ] 7. Acceptance tests written and failing, then passing and `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated and pushed to `main`

## Verification

Run the commands above against [find-material.spec.mjs](../../tests/acceptance/find-material.spec.mjs). Each runs at 390 × 844 touch and 1440 × 900 desktop in light and dark. The Sento project confirms Topic results, Library and Article. Library long derives from Library. The design uses the shared card, focus ring and topic controls.

- L2-002.1 initially showed “When a pattern repeats” instead of the dual-tag “Know your signals” in Notice patterns on all four mock baselines. All four passed after filtering the published catalogue, including empty topic recovery and rejecting an external path before retry. Repeated on the 005 candidate with its 006 exercise and isolated guide and video entries.
- L2-002.2 reached the ordered titles but found no Body scan link in all four cases. After adding native links with topic labels, format and minutes, all four passed. Each opened the release-pinned exercise, video, plan and article by touch or Enter and checked the matching heading. The article and exercise use the shared reader. Video and guide destinations use isolated headings.

## Notes

Parent — [003 — Publish a first lesson and practice it](003-publish-a-first-lesson-and-practice-it.md). J10 in [journeys](../journeys.md) — Browse by topic. Block completion on missing prerequisite evidence or an unresolved acceptance failure.
