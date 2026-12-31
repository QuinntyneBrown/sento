# 024 — Seek, replay and continue into practice

**Status:** Blocked · **Type:** Slice · **Journey:** J08 · **Effort:** 2 days

## Goal

Play, pause, seek, replay or continue to a related activity. Pause at a known frame and seek.

## Dependencies

[023 — Start real paused video on both devices](023-start-real-paused-video-on-both-devices.md) · [011 — Teach all five skills with worked examples](011-teach-all-five-skills-with-worked-examples.md)

## Requirements

[L2-005 Practical exercises](../specs/L2.md#l2-005-practical-exercises) · [L2-006 Real playback](../specs/L2.md#l2-006-real-playback)

## Design

[Practice a skill](../detailed-designs/learning/practice-a-skill/README.md) · [Watch a lesson](../detailed-designs/learning/watch-a-lesson/README.md)

- HTML states — [video / paused](../mocks/pages/video/paused.html) · [video / ended](../mocks/pages/video/ended.html) · [article / default](../mocks/pages/article/default.html) · [exercise / default](../mocks/pages/exercise/default.html)
- Magic Patterns — [video / paused](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=xuTgZgbkwCpkWdz2nXBEFg) · [video / ended](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=gkxWh2B5yBuUHto4kVcEhX) · [article / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=smFhTJTozQatXLprH7jMXq) · [exercise / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=uv8wALmaQNjkHLxzyaDZF4). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`
- Components — [player](../design-system/components/player.html) · [slider](../design-system/components/slider.html) · [breadcrumb](../design-system/components/breadcrumb.html) · [link](../design-system/components/link.html) · [list](../design-system/components/list.html) · [button](../design-system/components/button.html)
- Patterns — [content](../design-system/patterns/content.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, LessonPage, PlayerPanel, ExercisePage for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially the ended view offers no next activity. Recover from an interrupted seek with the valid midpoint, replay and follow the named activity back to discovery.

### L2-006.3

Given playing media, when paused, sought to midpoint, resumed and played to completion, then time stops while paused, resumes within one second of midpoint and ends with replay and a related activity available.

Pause and compare media time across animation frames. Seek to half and check seeked position and resumed clock. Await actual end and open Replay then activity.

`npx playwright test tests/acceptance/watch-a-lesson.spec.mjs -g 'L2-006.3'`

### L2-005.3

Given a standalone lesson, when its end is reached, then a named related activity opens in one action and a return route leads back to discovery.

LessonPage at final section of each format. Activate once and return via discovery link.

`npx playwright test tests/acceptance/practice-a-skill.spec.mjs -g 'L2-005.3'`

Write each named case first. Confirm red on the missing outcome, fix setup errors or investigate unexpected passes before coding, then make the smallest passing change. Rerun, refactor and record green results and regressions under the [execution contract](implementation-plan.md).

## Definition of done

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [ ] 7. Acceptance tests written and failing, then passing and `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated and pushed to `main`

## Verification

The Sento canvas confirms Paused at midpoint, Lesson ended, Article and Exercise against the manifest IDs above. The existing mocks and player page fit 360, 390, 768, 1280 and 1440 pixels in light and dark. Checks passed for 148 mocks, 63 design pages and 192 contrast pairs. The player contract now separates Replay from the named exercise link.

**L2-005.3 articles.** On `4d4602e` the command above failed in all four device and theme combinations. The exercise only offered discovery after finishing. All four passed after adding Back to explore. Each covers five named activities, missing actions, retry and return without recording completion.

**Scope.** Implementing-issues and implementing-incrementally guide the browser checks. Engineering-requirements, writing-html-mocks, extracting-design-systems and writing-software-design-documents cover the requirements and handoff design. The static JavaScript reader has no Angular project, build, type check or lint command.

**Prerequisites.** Keep J08 at 0% of four days pending 023 and 011. Issue 011 needs approved content and independent rights evidence through 004. Repeat the commands above on admitted resources.

## Notes

Parent — [022 — Learn by video and finish a guided plan](022-learn-by-video-and-finish-a-guided-plan.md). J08 in [journeys](../journeys.md) — Watch a video lesson. Block completion on missing prerequisite evidence or an unresolved acceptance failure.
