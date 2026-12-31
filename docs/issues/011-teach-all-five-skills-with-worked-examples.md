# 011 — Teach all five skills with worked examples

**Status:** Open · **Type:** Slice · **Journey:** J07 · **Effort:** 1 day

## Goal

Explore emotions, triggers, empathy, self-regulation and reflection through five practical articles. Extend the first pair with four original article and exercise pairs.

## Dependencies

[006 — Practice privately without writing an answer](006-practice-privately-without-writing-an-answer.md)

## Requirements

[L2-004 Curriculum and articles](../specs/L2.md#l2-004-curriculum-and-articles)

## Design

[Practice a skill](../detailed-designs/learning/practice-a-skill/README.md)

- HTML states — [article / patterns](../mocks/pages/article/patterns.html) · [article / empathy](../mocks/pages/article/empathy.html) · [article / pause](../mocks/pages/article/pause.html) · [article / reflection](../mocks/pages/article/reflection.html) · [exercise / patterns](../mocks/pages/exercise/patterns.html)
- Magic Patterns — [article / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=smFhTJTozQatXLprH7jMXq) · [exercise / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=uv8wALmaQNjkHLxzyaDZF4). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`
- Components — [breadcrumb](../design-system/components/breadcrumb.html) · [link](../design-system/components/link.html) · [list](../design-system/components/list.html) · [button](../design-system/components/button.html)
- Patterns — [content](../design-system/patterns/content.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, LessonPage, ExercisePage for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially the trigger example lacks a second event. Reject that draft, add the comparison and rerun the reading and exercise checks for all five pairs.

### L2-004.2

Given the five articles, when reviewed against their topics, then one pairs body cues with emotion names, one compares triggers across two events, one explores another perspective, one demonstrates pausing before responding and one uses a reflection prompt.

Review dated article excerpts against the five-part rubric. Reject an example missing the second event.

`npx playwright test tests/acceptance/practice-a-skill.spec.mjs -g 'L2-004.2'`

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
