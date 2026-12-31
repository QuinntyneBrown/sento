# 023 — Start real paused video on both devices

**Status:** Open · **Type:** Slice · **Journey:** J08 · **Effort:** 2 days

## Goal

Play, pause, seek, replay or continue to a related activity. Serve two original rights-cleared clips with range support.

## Dependencies

[009 — Browse a topic and return to the same card](009-browse-a-topic-and-return-to-the-same-card.md) · [007 — Show credits where permission requires them](007-show-credits-where-permission-requires-them.md)

## Requirements

[L2-006 Real playback](../specs/L2.md#l2-006-real-playback)

## Design

[Watch a lesson](../detailed-designs/learning/watch-a-lesson/README.md)

- HTML states — [video / default](../mocks/pages/video/default.html) · [video / playing](../mocks/pages/video/playing.html) · [video / mobile](../mocks/pages/video/mobile.html)
- Magic Patterns — [video / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=bzHpxCdDRPnNvvr9ZhzkCn) · [video / playing](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=m8m5tKtZqjvqw7dHfDXQ4X) · [video / mobile](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=x4TRNkZAvQ8bfYghFmLzD4). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`
- Components — [player](../design-system/components/player.html) · [slider](../design-system/components/slider.html)
- Patterns — [content](../design-system/patterns/content.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, LessonPage, PlayerPanel for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially Play advances no decoded frames. Reject an invalid source, restore valid bytes and measure actual frame and clock events on each device.

### L2-006.1

Given each published video on both journey devices, when opened, then playback is paused and the title, duration and play control are present.

PlayerPanel on every published source. Check paused indicator, title, minutes and enabled Play.

`npx playwright test tests/acceptance/watch-a-lesson.spec.mjs -g 'L2-006.1'`

### L2-006.2

Given a successful media response, when play is activated, then a decoded frame appears and playback time advances by at least two seconds within five seconds on the L2-022 connection.

PlayerPanel on shaped link. Poll decoded frame callback and clock delta against click timestamp. Check visible moving picture and elapsed label.

`npx playwright test tests/acceptance/watch-a-lesson.spec.mjs -g 'L2-006.2'`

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

Parent — [022 — Learn by video and finish a guided plan](022-learn-by-video-and-finish-a-guided-plan.md). J08 in [journeys](../journeys.md) — Watch a video lesson. Block completion on missing prerequisite evidence or an unresolved acceptance failure.
