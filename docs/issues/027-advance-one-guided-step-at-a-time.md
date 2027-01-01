# 027 — Advance one guided step at a time

**Status:** Open · **Type:** Slice · **Journey:** J01 · **Effort:** 1 day

## Goal

Preview the time commitment, then complete lessons and exercises in order. Complete the first article explicitly.

## Dependencies

[026 — Preview and start two ordered learning plans](026-preview-and-start-two-ordered-learning-plans.md)

## Requirements

[L2-008 Guided sequences](../specs/L2.md#l2-008-guided-sequences)

## Design

[Follow a plan](../detailed-designs/learning/follow-a-plan/README.md)

- HTML states — [article / guided](../mocks/pages/article/guided.html) · [outline / next](../mocks/pages/outline/next.html) · [outline / failed](../mocks/pages/outline/failed.html) · [video / signals-step-2](../mocks/pages/video/signals-step-2.html)
- Magic Patterns — [article / guided](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=jibDJMYGacsvNBC7b65JeS) · [outline / next](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=ayyTwtqTMJXh4QgZK3zrZG) · [outline / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=fWdEPrMGh4m2q59vDsQnUF) · [video / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=bzHpxCdDRPnNvvr9ZhzkCn). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`
- Components — [breadcrumb](../design-system/components/breadcrumb.html) · [link](../design-system/components/link.html) · [stepper](../design-system/components/stepper.html) · [progress-bar](../design-system/components/progress-bar.html) · [player](../design-system/components/player.html) · [slider](../design-system/components/slider.html)
- Patterns — [content](../design-system/patterns/content.html) · [navigation](../design-system/patterns/navigation.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, LessonPage, OutlinePage, PlayerPanel for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially a double activation skips the video. Abort the write and keep the count, retry and follow the next title exactly once.

### L2-008.4

Given a nonfinal step, when marked complete, then the count increases once and a named next action opens the next step in order.

Complete G step one and activate named step two. Check new position and one checkmark.

`npx playwright test tests/acceptance/follow-a-plan.spec.mjs -g 'L2-008.4'`

Write each named case first. Confirm red on the missing outcome, fix setup errors or investigate unexpected passes before coding, then make the smallest passing change. Rerun, refactor and record green results and regressions under the [execution contract](implementation-plan.md).

## Definition of done

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [ ] 3. Magic Patterns design confirmed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing and `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated and pushed to `main`

## Verification

On `c91c464` the new 390 light cases in `tests/acceptance/follow-a-plan.spec.mjs` failed because the first lesson had no Mark step complete button. Rerun the criterion commands above across both sizes and themes. The candidate advances once after retry and all six steps of Listen with care pass in order.

Before publication run the guided and disclosure cases, `npm run readiness` and `npm test`. The candidate uses existing Sento components and tokens. Step 5 needs no new primitives. Keep steps 3–4 open for review of the shared first article and actual video lengths against the frames. Repeat with admitted content, signed editorial and rights evidence, assistive technology and real devices before closing. No journey credit yet.

## Notes

Parent — [022 — Learn by video and finish a guided plan](022-learn-by-video-and-finish-a-guided-plan.md). J01 in [journeys](../journeys.md) — Follow a guided plan. Block completion on missing prerequisite evidence or an unresolved acceptance failure.

## Current section on a guided step

The HTML mocks place a plan's [opening step](../mocks/pages/article/guided.html)
and its [review](../mocks/pages/article/review.html) under Guided plans. They
place every [later step](../mocks/pages/video/signals-step-2.html) and the
[missing lesson](../mocks/pages/article/error.html) under Explore. The app now
follows that rule. Back to outline still leads to the plan. Later steps stay at
their `/guides` addresses, so the owner may prefer Guided plans throughout. That
would need the later mocks changed.

Listen with care opens on its own lesson now, and its
[opening step](../mocks/pages/article/listen-step-1.html) is under Explore in
the mocks. Only the first plan in the index keeps its opening step under Guided
plans. The L2-008.4 second-sequence test failed on that step without the change.
At 1440 px the step went from 7,830 differing pixels to 0.
