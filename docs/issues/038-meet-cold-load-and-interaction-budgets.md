# 038 — Meet cold-load and interaction budgets

**Status:** Open · **Type:** Slice · **Journey:** J26 · **Effort:** 2 days

## Goal

Measure page loads, searches and progress updates under realistic demand. Run a fixed mobile profile with a seeded catalogue.

## Dependencies

[030 — Choose a starting point or resume from home](030-choose-a-starting-point-or-resume-from-home.md) · [016 — Count, reverse and finish personal practice](016-count-reverse-and-finish-personal-practice.md)

## Requirements

[L2-022 Performance and scale](../specs/L2.md#l2-022-performance-and-scale)

## Design

[Monitor delivery](../detailed-designs/operations/monitor-delivery/README.md)

- HTML states — [home / default](../mocks/pages/home/default.html) · [library / results](../mocks/pages/library/results.html) · [plan / default](../mocks/pages/plan/default.html)
- Magic Patterns — [home / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=w4i7Zkdk5SEKUrj7TunRzr) · [library / results](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=fmdyWsRkq7pM2TzQSyPmQr) · [plan / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=emRabikdBkChQNXCjaCXqK). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`, `--color-success-fg`
- Components — [hero](../design-system/components/hero.html) · [top-bar](../design-system/components/top-bar.html) · [card](../design-system/components/card.html) · [chip](../design-system/components/chip.html) · [text-field](../design-system/components/text-field.html) · [progress-bar](../design-system/components/progress-bar.html) · [checkbox](../design-system/components/checkbox.html)
- Patterns — [navigation](../design-system/patterns/navigation.html) · [feedback](../design-system/patterns/feedback.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, HomePage, DiscoveryPage, Card, PersonalPlanPage for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially a video body downloads on home. Reject a deliberately overweight build, defer media and repeat the full sample on the corrected candidate.

### L2-022.1

Given 30 cold loads per journey entry on a mobile browser with 4x CPU slowdown, 10 Mbps down, 2 Mbps up and 100 ms round trip, when measured, then 75th percentile largest contentful paint is at most 2.5 seconds and cumulative layout shift at most 0.1.

Run shaped mobile Chromium at home, guided and personal entry. Collect final paint and shift observations for each sample set.

`npx playwright test tests/acceptance/monitor-delivery.spec.mjs -g 'L2-022.1'`

### L2-022.2

Given a seeded 1,000-item catalogue on that device, when performing 100 searches and 100 completion toggles, then the 95th percentile time to visible results or updated progress is at most 300 ms for each action.

Use fixed seed and alternating match sizes and Boolean checks. Measure input to first painted correct label for each series.

`npx playwright test tests/acceptance/monitor-delivery.spec.mjs -g 'L2-022.2'`

### L2-022.4

Given a cold home visit, when inspecting transferred resources before interaction, then compressed transfer is at most 1 MiB and zero video body bytes are downloaded.

Inspect cold home transfer log through settled initial render. Sum encoded transfers and inspect media bytes.

`npx playwright test tests/acceptance/monitor-delivery.spec.mjs -g 'L2-022.4'`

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

On ffc4075 the candidate already deferred video. With no budget checks, the
390 light baseline accepted 2,501 ms LCP and 301 ms interactions. The home
case now fetches the local clip on purpose and must reject both video bytes
and the excess transfer before repeating with clean contexts. The initial
interaction run waited on a collapsed plan. Open plan now precedes timing.

Use the criterion commands above or run all cases with
`npx playwright test monitor-delivery --fully-parallel --workers=4`.
The corrected interaction matrix passed with mobile p95 below 49 ms for
search and 66 ms for progress. The library indexes lowercase fields once.
Run `npm run readiness` and `npm test` on the integrated revision. See
measurements.json in each Playwright result for raw values and host details.

Steps 3–5 are N/A for instrumentation and indexing with unchanged views.
Keep this slice open through 016 and 030. Repeat with approved material and
the production build after rights, independent reviews and device checks.

## Notes

Parent — [034 — Operate and review the release safely](034-operate-and-review-the-release-safely.md). J26 in [journeys](../journeys.md) — Check performance under load. Block completion on missing prerequisite evidence or an unresolved acceptance failure.
