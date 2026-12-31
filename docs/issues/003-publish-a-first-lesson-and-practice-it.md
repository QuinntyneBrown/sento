# 003 — Publish a first lesson and practice it

**Status:** Open · **Type:** Epic · **Journey:** n/a · **Effort:** 12 days

## Goal

A reader follows a credited example into a private exercise and can return through the catalogue.

## Dependencies

None. The verified [mocks](001-html-mocks.md) and [design system](002-design-system.md) are available.

## Requirements

[L2-002 Topic catalogue](../specs/L2.md#l2-002-topic-catalogue) · [L2-003 Search and recovery](../specs/L2.md#l2-003-search-and-recovery) · [L2-004 Curriculum and articles](../specs/L2.md#l2-004-curriculum-and-articles) · [L2-005 Practical exercises](../specs/L2.md#l2-005-practical-exercises) · [L2-013 Private reflection and storage](../specs/L2.md#l2-013-private-reflection-and-storage) · [L2-016 Rights and provenance](../specs/L2.md#l2-016-rights-and-provenance)

## Design

[Find material](../detailed-designs/discovery/find-material/README.md) · [Practice a skill](../detailed-designs/learning/practice-a-skill/README.md) · [Control personal data](../detailed-designs/privacy/control-personal-data/README.md) · [Release material](../detailed-designs/publication/release-material/README.md)


- HTML states — [library / topic](../mocks/pages/library/topic.html) · [article / default](../mocks/pages/article/default.html) · [exercise / default](../mocks/pages/exercise/default.html) · [credits / default](../mocks/pages/credits/default.html) · [publisher / default](../mocks/pages/publisher/default.html)
- Magic Patterns — [library / topic](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=iCJ9w5N5jgWo7D9fFDjcdN) · [article / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=smFhTJTozQatXLprH7jMXq) · [exercise / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=uv8wALmaQNjkHLxzyaDZF4) · [credits / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=k9S1aZFSEG6FAux4JNLaZ1) · [publisher / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=d4jSa9a2E6LeXEkWnz1rwC). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`
- Components — [card](../design-system/components/card.html) · [chip](../design-system/components/chip.html) · [text-field](../design-system/components/text-field.html) · [breadcrumb](../design-system/components/breadcrumb.html) · [link](../design-system/components/link.html) · [list](../design-system/components/list.html) · [button](../design-system/components/button.html) · [description-list](../design-system/components/description-list.html) · [table](../design-system/components/table.html) · [badge](../design-system/components/badge.html)
- Patterns — [navigation](../design-system/patterns/navigation.html) · [content](../design-system/patterns/content.html) · [tables](../design-system/patterns/tables.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, DiscoveryPage, Card, LessonPage, ExercisePage, CreditsPage, PublisherPage for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests

Open the first credited article from a filtered list. Initially its activity link is missing. Reject a candidate with missing proof, restore the credit and verify the reader can practice and return to the same card. Use the child test commands below as the ATDD suite.

## Slices

- [ ] [004 — Record authorship before admitting a lesson](004-record-authorship-before-admitting-a-lesson.md) — L2-016.1 passes on fixtures. Signed editorial inventory pending.
- [ ] [005 — Read an example and open its exercise](005-read-an-example-and-open-its-exercise.md) — L2-004.3 passes on the candidate. Awaiting approved content from 004.
- [ ] [006 — Practice privately without writing an answer](006-practice-privately-without-writing-an-answer.md) — L2-005.1, L2-013.1 · Linked practice passes locally. Approved pair pending.
- [ ] [007 — Show credits where permission requires them](007-show-credits-where-permission-requires-them.md) — L2-016.2 · Local reader and credits integrated. Signed review pending.
- [ ] [008 — Block releases with incomplete rights](008-block-releases-with-incomplete-rights.md) — L2-016.3 passes in isolation. Awaiting signed 007 integration.
- [ ] [009 — Browse a topic and return to the same card](009-browse-a-topic-and-return-to-the-same-card.md) — L2-002.1, L2-002.2, L2-002.3 · Reader and exercise return links and Back from guide outlines pass. Awaiting approved 006 content.
- [ ] [010 — Search within a topic and clear zero results](010-search-within-a-topic-and-clear-zero-results.md) — L2-003.1, L2-003.2, L2-003.3 · Filtered return through practice and guide outlines passes. Awaiting 009 sign-off.
- [ ] [011 — Teach all five skills with worked examples](011-teach-all-five-skills-with-worked-examples.md) — L2-004.2 passes through retry and return for five candidate pairs. Approval pending through 006.

## Notes

Effort is the sum of the children. Use their criterion tests and [execution contract](implementation-plan.md) for acceptance. Start with the missing outcome in 004. Require green success, failure and recovery cases across all children before closing. External prerequisites apply to the children that link them.
