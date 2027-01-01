# 026 — Preview and start two ordered learning plans

**Status:** Open · **Type:** Slice · **Journey:** J01 · **Effort:** 2 days

## Goal

Preview the time commitment, then complete lessons and exercises in order. Build G and H from published pairs, including a shared lesson.

## Dependencies

[024 — Seek, replay and continue into practice](024-seek-replay-and-continue-into-practice.md) · [025 — Offer synchronized captions and independent descriptions](025-offer-synchronized-captions-and-independent-descriptions.md) · [013 — Save a validated goal with distinct exercises](013-save-a-validated-goal-with-distinct-exercises.md) · [020 — Retry aborted plan changes exactly once](020-retry-aborted-plan-changes-exactly-once.md)

## Requirements

[L2-008 Guided sequences](../specs/L2.md#l2-008-guided-sequences)

## Design

[Follow a plan](../detailed-designs/learning/follow-a-plan/README.md)

- HTML states — [guides / default](../mocks/pages/guides/default.html) · [outline / default](../mocks/pages/outline/default.html) · [outline / empathy](../mocks/pages/outline/empathy.html) · [article / guided](../mocks/pages/article/guided.html)
- Magic Patterns — [guides / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=oxhC8n5vVpcz5qQmsroW18) · [outline / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=fWdEPrMGh4m2q59vDsQnUF) · [article / guided](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=jibDJMYGacsvNBC7b65JeS). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`
- Components — [card](../design-system/components/card.html) · [list](../design-system/components/list.html) · [stepper](../design-system/components/stepper.html) · [progress-bar](../design-system/components/progress-bar.html) · [breadcrumb](../design-system/components/breadcrumb.html) · [link](../design-system/components/link.html)
- Patterns — [navigation](../design-system/patterns/navigation.html) · [content](../design-system/patterns/content.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, GuidesPage, OutlinePage, LessonPage for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially the preview total omits exercise minutes. Reject a missing reference, restore it and start at step one after disclosure. Retry an aborted start.

### L2-008.1

Given a guided plan, when previewed, then it lists its objective, total minutes equal to the step estimates and at least three ordered steps including an article, video and exercise.

OutlinePage for G and H. Sum fixture durations independently and check ordered formats.

`npx playwright test tests/acceptance/follow-a-plan.spec.mjs -g 'L2-008.1'`

### L2-008.2

Given the full set of guided plans, when their steps are compared with the curriculum, then every one of the five skill areas has a lesson and a practical exercise in at least one plan.

Join both outlines to topic pairs. Remove one topic exercise from all guides and expect rejection.

`npx playwright test tests/acceptance/follow-a-plan.spec.mjs -g 'L2-008.2'`

### L2-008.3

Given a new plan, when started, then the first step opens with position, total and a route to the outline.

Start G in empty profile. Check first title and position then return to outline.

`npx playwright test tests/acceptance/follow-a-plan.spec.mjs -g 'L2-008.3'`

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

On `6bacbee` the new 390 light cases in `tests/acceptance/follow-a-plan.spec.mjs` failed because the list, invalid-plan recovery and disclosure had no route. Rerun the criterion commands above across both sizes and themes. Both candidate outlines and interrupted starts pass with synthetic data.

Before publication run the guided and disclosure cases, `npm run readiness` and `npm test`. The candidate uses existing Sento components and tokens. Step 5 needs no new primitives. Keep steps 3–4 open for review of the shared first article and actual video lengths against the frames. Repeat with admitted content, signed editorial and rights evidence, assistive technology and real devices before closing. No journey credit yet.

## Notes

Parent — [022 — Learn by video and finish a guided plan](022-learn-by-video-and-finish-a-guided-plan.md). J01 in [journeys](../journeys.md) — Follow a guided plan. Block completion on missing prerequisite evidence or an unresolved acceptance failure.

## Empty guided catalogue

The [empty Guides mock](../mocks/pages/guides/empty.html?chrome=0) defines
the view for an explicitly empty guide index. The candidate shows the
explanation and an Explore lessons action. Explore continues to show lessons
from the same catalogue. A requested guide still uses the unavailable
view when its outline is missing. Publication continues to require the
complete catalogue and curriculum coverage.

The L2-008.1 empty-index regression replaced only the guides array in the
candidate response. It failed in both themes on phone and desktop at the
Plan unavailable heading. The corrected case checks the empty copy and
follows the action to a populated Explore result list.

## Guided layout parity

The plan index, outline and step pages follow their HTML mocks. The index uses
illustrated cards. The outline numbers each step, shows its time and keeps the
format available to assistive technology. Totals come from the catalogue.
Know your signals takes 24 minutes, as its mock shows. Listen with care takes
20. Its mock prints 21 above six steps that add up to 20, and L2-008.1 requires
the total to equal its steps.

The outline shows Saved in this browser only without the padlock, as its mock
does. The plan editor keeps the padlock. L2-013.2 needs that notice before the
first save. The [Listen with care mock](../mocks/pages/outline/empathy.html) shows
a learner who has already started Know your signals, so it has no notice. The
app follows both. It drops the notice once this browser holds saved work.

Listen with care has the mock's six steps. The candidate had an extra opening
lesson, What is this feeling, that no criterion asks for. Know your signals
still teaches it. L2-008.2 still finds a lesson and an exercise for all five
skills. Progress saved against the longer plan keeps its remaining steps. The
L2-009.1 test for that fails without the change, because the saved record was
refused. The two plans share Take one breath, so the check that progress stays
within one plan now finishes that exercise in Know your signals.

Each step's number and title are now one run of text. A list counter drew them
apart, which shifted some letters from the [outline mock](../mocks/pages/outline/default.html)
by less than a pixel. The steps keep their list semantics. The plan label in
[017](017-reopen-and-revise-one-of-two-similar-plans.md) and the exercise's
Optional label follow the same rule.
