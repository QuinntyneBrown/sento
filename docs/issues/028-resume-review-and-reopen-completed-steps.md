# 028 — Resume, review and reopen completed steps

**Status:** Open · **Type:** Slice · **Journey:** J05 · **Effort:** 2 days

## Goal

Return to the first unfinished step or review completed lessons. Restart after repeated completion on G.

## Dependencies

[027 — Advance one guided step at a time](027-advance-one-guided-step-at-a-time.md)

## Requirements

[L2-009 Resume guided learning](../specs/L2.md#l2-009-resume-guided-learning)

## Design

[Follow a plan](../detailed-designs/learning/follow-a-plan/README.md)

- HTML states — [outline / resume](../mocks/pages/outline/resume.html) · [outline / success](../mocks/pages/outline/success.html) · [article / review](../mocks/pages/article/review.html) · [plans / default](../mocks/pages/plans/default.html)
- Magic Patterns — [outline / resume](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=dV7nqvparPYrQ21EaFGvHg) · [outline / success](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=pmXHZVWsGCg621XGoJWokC) · [article / review](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=uvdgzkj2zTHE8gz1uotdrp) · [plans / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=x2Er6hbjjTUXPR3sBMMKBb). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`
- Components — [stepper](../design-system/components/stepper.html) · [progress-bar](../design-system/components/progress-bar.html) · [breadcrumb](../design-system/components/breadcrumb.html) · [link](../design-system/components/link.html) · [card](../design-system/components/card.html) · [empty-state](../design-system/components/empty-state.html)
- Patterns — [navigation](../design-system/patterns/navigation.html) · [content](../design-system/patterns/content.html) · [empty-error](../design-system/patterns/empty-error.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, OutlinePage, LessonPage, PlansPage for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially H inherits G’s check. Review a finished step without changing it, uncheck explicitly and resume the reopened step on G.

### L2-009.1

Given two plans sharing a lesson, when it is completed twice in one plan and the browser reopens, then only that plan counts it once and resume opens its earliest unfinished step.

Start G and H. Repeat G check and relaunch persistent profile. Check G resumes at step two and H at one.

`npx playwright test tests/acceptance/follow-a-plan.spec.mjs -g 'L2-009.1'`

### L2-009.2

Given all steps finished, when the outline opens, then it shows the full count, completion, review links and an action to start a personal plan.

Finish G. Follow every review link then open personal creation.

`npx playwright test tests/acceptance/follow-a-plan.spec.mjs -g 'L2-009.2'`

### L2-009.3

Given a finished plan, when one step is reopened for reading, then progress stays complete until explicitly unchecked and resume then targets that step.

Review finished G step two then uncheck. Compare summary before and after and resume at two.

`npx playwright test tests/acceptance/follow-a-plan.spec.mjs -g 'L2-009.3'`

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

Parent — [022 — Learn by video and finish a guided plan](022-learn-by-video-and-finish-a-guided-plan.md). J05 in [journeys](../journeys.md) — Resume guided learning. Block completion on missing prerequisite evidence or an unresolved acceptance failure.
