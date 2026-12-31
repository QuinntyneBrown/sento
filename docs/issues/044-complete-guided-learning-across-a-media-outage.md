# 044 — Complete guided learning across a media outage

**Status:** Open · **Type:** Slice · **Journey:** J24 · **Effort:** 1 day

## Goal

Test learning, planning and failure recovery on mobile and desktop. From a new profile finish G on both devices.

## Dependencies

[042 — Verify contrast, touch targets and reduced motion](042-verify-contrast-touch-targets-and-reduced-motion.md) · [029 — Enforce the complete launch curriculum](029-enforce-the-complete-launch-curriculum.md)

## Requirements

[L2-024 Journey regression tests](../specs/L2.md#l2-024-journey-regression-tests)

## Design

[Verify journeys](../detailed-designs/verification/verify-journeys/README.md)

- HTML states — [library / no-results](../mocks/pages/library/no-results.html) · [article / default](../mocks/pages/article/default.html) · [video / error](../mocks/pages/video/error.html) · [video / transcript](../mocks/pages/video/transcript.html) · [outline / success](../mocks/pages/outline/success.html)
- Magic Patterns — [library / no-results](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=wGVbvA9RP5RCV1gC2UtrzF) · [article / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=smFhTJTozQatXLprH7jMXq) · [video / error](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=m5Eqv8d2d8oafVzaiSKpTV) · [video / transcript](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=dgp9sYTYehqVcntYmWofw3) · [outline / success](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=pmXHZVWsGCg621XGoJWokC). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`
- Components — [card](../design-system/components/card.html) · [chip](../design-system/components/chip.html) · [text-field](../design-system/components/text-field.html) · [breadcrumb](../design-system/components/breadcrumb.html) · [link](../design-system/components/link.html) · [player](../design-system/components/player.html) · [slider](../design-system/components/slider.html) · [stepper](../design-system/components/stepper.html) · [progress-bar](../design-system/components/progress-bar.html)
- Patterns — [navigation](../design-system/patterns/navigation.html) · [content](../design-system/patterns/content.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, DiscoveryPage, Card, LessonPage, PlayerPanel, OutlinePage, HomePage, ExercisePage, PlansPage, PlanEditor, PersonalPlanPage, ConfirmDialog for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially a resumed video loses the first check. Clear a search miss, interrupt playback, use text, reconnect and finish after restart.

### L2-024.1

Given a fresh profile on touch mobile at 390 by 844 and desktop at 1440 by 900, when each runs the learning journey, then the spec verifies topic browsing, empty search and recovery, article reading, real playback, captions, transcript, guided step completion, reload, resume and final completion.

Learning journey on G. Check every transition including zero count, Clear, actual frame, cue, paragraph, resume title and full outline.

`npx playwright test tests/acceptance/verify-journeys.spec.mjs -g 'L2-024.1'`

### L2-024.3

Given an interrupted video request on each device, when the learning spec opens the transcript and retries after restoration, then it verifies visible transcript text, resumed playback and preserved step count.

Interrupt G video after first check. Check transcript before restoring response, moving time after retry and one completed step.

`npx playwright test tests/acceptance/verify-journeys.spec.mjs -g 'L2-024.3'`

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

## Notes

Parent — [043 — Prove both journeys before release](043-prove-both-journeys-before-release.md). J24 in [journeys](../journeys.md) — Verify both learner journeys. Block completion on missing prerequisite evidence or an unresolved acceptance failure.

## Verification

On 07fd251 the combined L2-024.1 and L2-024.3 case above failed in all four Chromium configurations. The first check survived playback recovery, but the live restoration notice remained empty. The player now reports recovery only on playback and clears stale feedback on failure. The same assertions passed on touch-emulated 390 × 844 and desktop 1440 × 900 in both themes, including decoded frames, live cue, transcript, reload, profile restart and all seven review links.

Run either mapped command for the combined case, then `npm run readiness` and `npm test` on the commit. Steps 3–4 await independent review of the existing restored state. Step 5 is N/A because the existing notice and tokens are reused. Keep 044 open pending 029 content and rights evidence and 042 review.
