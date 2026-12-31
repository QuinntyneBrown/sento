# 007 — Show credits where permission requires them

**Status:** Open · **Type:** Slice · **Journey:** J23 · **Effort:** 1 day

## Goal

Check authorship, permissions and credits, then correct blocked assets before publishing. Inspect a licensed illustration alongside the first lesson.

## Dependencies

[005 — Read an example and open its exercise](005-read-an-example-and-open-its-exercise.md)

## Requirements

[L2-016 Rights and provenance](../specs/L2.md#l2-016-rights-and-provenance)

## Design

[Release material](../detailed-designs/publication/release-material/README.md)

- HTML states — [credits / default](../mocks/pages/credits/default.html) · [article / default](../mocks/pages/article/default.html)
- Magic Patterns — [credits / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=k9S1aZFSEG6FAux4JNLaZ1) · [article / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=smFhTJTozQatXLprH7jMXq). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`
- Components — [description-list](../design-system/components/description-list.html) · [breadcrumb](../design-system/components/breadcrumb.html) · [link](../design-system/components/link.html)
- Patterns — [content](../design-system/patterns/content.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, CreditsPage, LessonPage for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially its required credit is missing. Block an adaptation outside the grant, substitute a permitted asset and verify the credit in context.

### L2-016.2

Given licensed material, when reviewed, then documented permissions cover distribution and any adaptations and required attribution is visible at the specified location.

Review transformed licensed image against grant. Inspect credit in rendered lesson and reject an unauthorized edit.

`npx playwright test tests/acceptance/release-material.spec.mjs -g 'L2-016.2'`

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
