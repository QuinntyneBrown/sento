# 005 — Read an example and open its exercise

**Status:** Open · **Type:** Slice · **Journey:** J07 · **Effort:** 2 days

## Goal

Explore emotions, triggers, empathy, self-regulation and reflection through five practical articles. Serve the first original body-cue pair by stable ID in the accessible shell.

## Dependencies

[004 — Record authorship before admitting a lesson](004-record-authorship-before-admitting-a-lesson.md)

## Requirements

[L2-004 Curriculum and articles](../specs/L2.md#l2-004-curriculum-and-articles)

## Design

[Practice a skill](../detailed-designs/learning/practice-a-skill/README.md)

- HTML states — [article / default](../mocks/pages/article/default.html) · [exercise / default](../mocks/pages/exercise/default.html)
- Magic Patterns — [article / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=smFhTJTozQatXLprH7jMXq) · [exercise / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=uv8wALmaQNjkHLxzyaDZF4). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`
- Components — [breadcrumb](../design-system/components/breadcrumb.html) · [link](../design-system/components/link.html) · [list](../design-system/components/list.html) · [button](../design-system/components/button.html)
- Patterns — [content](../design-system/patterns/content.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, LessonPage, ExercisePage for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** The direct URL initially lacks the practice link. Reject a mismatched exercise ID without mixing releases, then restore it and follow the named link.

### L2-004.3

Given any article, when opened directly, then its title, learning objective, worked everyday example, practice instructions and a working link to a related exercise appear in reading order.

LessonPage via each direct URL. Check section order and follow the named activity.

`npx playwright test tests/acceptance/practice-a-skill.spec.mjs -g 'L2-004.3'`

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

Parent — [003 — Publish a first lesson and practice it](003-publish-a-first-lesson-and-practice-it.md). J07 in [journeys](../journeys.md) — Learn from everyday examples. Block completion on missing prerequisite evidence or an unresolved acceptance failure.
