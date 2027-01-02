# 009 — Browse a topic and return to the same card

**Status:** Blocked · **Type:** Slice · **Journey:** J09 · **Effort:** 2 days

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
- [x] 7. Acceptance tests written and failing, then passing and `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated and pushed to `main`

## Verification

Run the commands above against [find-material.spec.mjs](../../tests/acceptance/find-material.spec.mjs). Each runs at 390 × 844 touch and 1440 × 900 desktop in light and dark. The Sento project confirms Topic results, Library and Article. Library long derives from Library. The design uses the shared card, focus ring and topic controls.

- L2-002.1 initially showed “When a pattern repeats” instead of the dual-tag “Know your signals” in Notice patterns on all four mock baselines. All four passed after filtering the published catalogue, including empty topic recovery and rejecting an external path before retry. Repeated on the 005 candidate with its 006 exercise and isolated guide and video entries.
- L2-002.2 reached the ordered titles but found no Body scan link in all four cases. After adding native links with topic labels, format and minutes, all four passed. Each opened the release-pinned exercise, video, plan and article by touch or Enter and checked the matching heading. The article and exercise use the shared reader. Video and guide destinations use isolated headings.
- L2-002.3 initially returned to an inactive “Feelings in focus” link in all four cases. Restoring the topic, page and stable card ID passed all four, including page two, Previous and a removed item. A second set failed after retrying a duplicate ID response and using Forward then Back. Keeping the trigger in the history entry fixed all four. The journey also completes Body scan from the article.

After 010 landed at `53b0e95`, all four filtered Back cases showed four titles instead of the two matching “feeling”. Saving only the matching public IDs with the selected topic restored the exact subset and focused article. All four passed with `npx playwright test tests/acceptance/find-material.spec.mjs -g "Back keeps the topic subset"`. Clear all restored seven results.

After integrating 011 at `30f2e22`, four additional cases opened all ten article and exercise cards and compared ordered titles, metadata, headings and focus on every return. All 20 discovery cases passed. Run `node tools/candidate.mjs` and visit `/explore` for those five pairs. The [five-topic fixture](../../tests/acceptance/catalogue.mjs) adds overlapping tags and isolates unfinished peers.

**Regression evidence.** The first two verified checkpoints on main, `4632eea` and `dfd5735`, passed 76 and 80 tests with `npx playwright test`. Both passed `npm test` (3), mock coverage (148 states), design-system coverage (63 pages) and contrast (192 pairs). The topic view fit 11 widths in both themes. The final gate repeats those commands after integration. No browser exemption applies. The static candidate has no Angular workspace or build script.

Used implementing-issues, implementing-incrementally, engineering-requirements, writing-html-mocks, extracting-design-systems and writing-software-design-documents. The existing mock states cover the topic, long list and article. The card reference now documents link semantics and return focus.

**Outstanding evidence.** The 005 reader and 006 exercise work together on synthetic data. Issue 004 still needs the approved files, manifest, reviewer-signed ledger, detached signature, trusted public key and restricted proofs. Run the [release gate](../detailed-designs/publication/release-material/README.md) on the admitted set and repeat the three commands after 006 clears. Repeat the handoffs with real video and guide pages when available. No editorial approval or deployment is implied.

## Notes

Parent — [003 — Publish a first lesson and practice it](003-publish-a-first-lesson-and-practice-it.md). J09 in [journeys](../journeys.md) — Browse by topic. Block completion on missing prerequisite evidence or an unresolved acceptance failure.

## Integrated development check after edf77a3

The 390 light baseline had no reader link to Explore. The new header link returns to the focused card, as does Back to explore on a directly opened exercise card. Browser Back remains independent. The integrated catalogue includes two video destinations. Guides still use isolated fixtures.

The new return checks passed on 390 touch and 1440 desktop in both themes.
Run `npx playwright test tests/acceptance/find-material.spec.mjs tests/acceptance/practice-a-skill.spec.mjs`,
then `npm run readiness` and `npm test`. The [local walkthrough](../../README.md#local-development)
uses synthetic data. Repeat with admitted material and independent accessibility and device reviews before sign-off.

## Embedded guide integration after b95228b

On the 390 light candidate, `npx playwright test tests/acceptance/find-material.spec.mjs -g '390 light.*(search embedded|browse all five)'` failed before the repair. Name emotions listed three resources and omitted both plans. Verify all five exact topic sets, plan metadata, outline navigation, Back focus and retry after an invalid step.

The integrated cases now pass on 390 touch and 1440 desktop in both themes. Explore indexes 12 resources and two validated plans. Isolated discovery tests retain their separate flat catalogue. Rerun the discovery and practice commands above plus the guided and restart suites, full readiness and viewer checks. Development evidence only. Existing approval dependencies remain open.

## Library layout parity

Cards show their leading topic, format and time with the approved arrow. Plans
are filed under the topic most of their steps teach, and every topic remains
in the card's accessible text. Large counts use a thousands separator, and Next
names how many lessons follow.

The mocks show no refresh control. Refresh results stays beside Clear all and
appears when a pointer enters the row or the keyboard reaches it. Where the count
leaves no room it comes after Clear all, as [041](041-retain-drafts-across-rotation-and-text-enlargement.md) records. Searching
again for the same words also requests the latest catalogue, which covers touch.
An edition without lessons shows its own message and Refresh.

A title that is shorter than its neighbour's sits in the middle of its card, as the mock
shows. The expert library pinned every title to the top for a while, which moved up to four
titles at 576 and 851 px. That rule now applies only to cards that name an expert. An L2-017.1
case covers it and first failed in all four cases.

The light search field uses the browser's placeholder color, as the mock does.
In dark mode that color measures 2.87:1, so the design system's muted color
stays.
