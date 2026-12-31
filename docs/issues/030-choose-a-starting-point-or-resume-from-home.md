# 030 — Choose a starting point or resume from home

**Status:** Open · **Type:** Slice · **Journey:** J12 · **Effort:** 1 day

## Goal

Explore lessons, start a plan or resume without signing in. Open fresh and returning profiles.

## Dependencies

[028 — Resume, review and reopen completed steps](028-resume-review-and-reopen-completed-steps.md) · [010 — Search within a topic and clear zero results](010-search-within-a-topic-and-clear-zero-results.md) · [018 — Keep goals within the original browser profile](018-keep-goals-within-the-original-browser-profile.md)

## Requirements

[L2-001 First visit](../specs/L2.md#l2-001-first-visit)

## Design

[Find material](../detailed-designs/discovery/find-material/README.md)

- HTML states — [home / default](../mocks/pages/home/default.html) · [home / returning](../mocks/pages/home/returning.html) · [plans / empty](../mocks/pages/plans/empty.html)
- Magic Patterns — [home / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=w4i7Zkdk5SEKUrj7TunRzr) · [home / returning](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=ncxvWTzYhKgvfXa3ujuxYk) · [plans / empty](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=qtGGuEQ1KWrGkNpLRnw1Vh). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`
- Components — [hero](../design-system/components/hero.html) · [top-bar](../design-system/components/top-bar.html) · [card](../design-system/components/card.html) · [empty-state](../design-system/components/empty-state.html)
- Patterns — [navigation](../design-system/patterns/navigation.html) · [empty-error](../design-system/patterns/empty-error.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, HomePage, PlansPage for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially home lacks a working resume route. Clear the fixture profile, follow both empty-state actions, then save and return without exposing the goal.

### L2-001.1

Given an empty profile, when home opens, then it explains emotional intelligence and self-awareness in everyday terms and offers topic browsing, search, guided learning and personal planning without sign-in.

HomePage with fresh context. Follow all four entry links and check their destination headings.

`npx playwright test tests/acceptance/find-material.spec.mjs -g 'L2-001.1'`

### L2-001.2

Given no saved plans, when the learner opens their plans, then the empty state offers a guided plan and a personal plan creator without showing sample progress.

PlansPage after clear. Check both start buttons and absence of progress bars.

`npx playwright test tests/acceptance/find-material.spec.mjs -g 'L2-001.2'`

### L2-001.3

Given saved work, when the learner returns home, then a resume link opens the plan list without displaying goal text on home.

HomePage after saving P. Check the goal is absent even before following Resume.

`npx playwright test tests/acceptance/find-material.spec.mjs -g 'L2-001.3'`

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

On 2ca99db the 390 light L2-001 cases returned 404 at the test root, with no guided start on the empty list, no resume for either saved profile and no read retry. The preview used to redirect to one article. The three criterion commands above pass across 390 touch and 1440 desktop in both themes. The first integrated run exposed a credits link returning to the new home. It now links directly to /lesson/body-cues. Verify the integrated preview from home through the same article, credit and practice with the L2-016.2 spec.

Run find-material and release-material, then npm run readiness and npm test. The existing hero, cards, illustration and semantic tokens cover these states without new design primitives. Home uses the real video duration, a direct video card, both plan actions and a count-only resume check. Keep design comparison, independent accessibility and real device reviews open. Repeat against admitted content after prerequisites close.

## Notes

Parent — [022 — Learn by video and finish a guided plan](022-learn-by-video-and-finish-a-guided-plan.md). J12 in [journeys](../journeys.md) — Choose where to start. Block completion on missing prerequisite evidence or an unresolved acceptance failure.

## Home layout parity

Home uses the approved introduction, three starting cards and a quiet personal
plan link. A returning learner sees Resume my plans in place of Explore topics.
The L2-001.1 check reads the everyday explanation and follows every start.
