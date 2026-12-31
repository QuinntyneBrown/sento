# 006 — Practice privately without writing an answer

**Status:** Open · **Type:** Slice · **Journey:** J03 · **Effort:** 1 day

## Goal

Follow an exercise independently, reflect privately or add it to a plan. Finish Body scan from a direct URL.

## Dependencies

[005 — Read an example and open its exercise](005-read-an-example-and-open-its-exercise.md)

## Requirements

[L2-005 Practical exercises](../specs/L2.md#l2-005-practical-exercises) · [L2-013 Private reflection and storage](../specs/L2.md#l2-013-private-reflection-and-storage)

## Design

[Practice a skill](../detailed-designs/learning/practice-a-skill/README.md) · [Control personal data](../detailed-designs/privacy/control-personal-data/README.md)

- HTML states — [exercise / default](../mocks/pages/exercise/default.html) · [exercise / success](../mocks/pages/exercise/success.html)
- Magic Patterns — [exercise / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=uv8wALmaQNjkHLxzyaDZF4) · [exercise / success](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=iVCogiAMtXEYSR5u3fzerc). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`
- Components — [list](../design-system/components/list.html) · [button](../design-system/components/button.html)
- Patterns — [content](../design-system/patterns/content.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, ExercisePage for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially there is no finish condition. Reject an incomplete exercise with missing actions, restore the resource and continue without an answer.

### L2-005.1

Given an exercise, when opened, then it states a skill, purpose, duration in minutes, ordered actions, observable finish condition and optional reflection prompt.

ExercisePage outside a guide. Compare numbered steps and finish line with authored fixture.

`npx playwright test tests/acceptance/practice-a-skill.spec.mjs -g 'L2-005.1'`

### L2-013.1

Given a reflection prompt, when inspected, then it invites private thought and provides no answer field, recording or upload control.

Inspect each prompt including video follow-up. Check no editable answer, capture or file input.

`npx playwright test tests/acceptance/control-personal-data.spec.mjs -g 'L2-013.1'`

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

Parent — [003 — Publish a first lesson and practice it](003-publish-a-first-lesson-and-practice-it.md). J03 in [journeys](../journeys.md) — Practice an emotional skill. Block completion on missing prerequisite evidence or an unresolved acceptance failure.
