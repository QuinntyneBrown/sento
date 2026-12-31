# 039 — Sustain concurrent public reads

**Status:** Open · **Type:** Slice · **Journey:** J26 · **Effort:** 1 day

## Goal

Measure page loads, searches and progress updates under realistic demand. Use an authorized isolated replica and a deterministic article mix.

## Dependencies

[038 — Meet cold-load and interaction budgets](038-meet-cold-load-and-interaction-budgets.md)

## Requirements

[L2-022 Performance and scale](../specs/L2.md#l2-022-performance-and-scale)

## Design

[Monitor delivery](../detailed-designs/operations/monitor-delivery/README.md)

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially a slow sample passes the evaluator. Fail a threshold breach, restore capacity and measure a fresh ten-minute window.

### L2-022.3

Given 100 concurrent readers requesting 50 total catalogue and article reads per second for ten minutes, when measured at the service boundary, then 95th percentile response time stays below 500 ms and fewer than 1 percent of requests fail.

Drive isolated release with 100 readers sharing a paced 50 request/s queue split equally by class. Include timeouts in 30,000 attempts.

`npx playwright test tests/acceptance/monitor-delivery.spec.mjs -g 'L2-022.3'`

Write each named case first. Confirm red on the missing outcome, fix setup errors or investigate unexpected passes before coding, then make the smallest passing change. Rerun, refactor and record green results and regressions under the [execution contract](implementation-plan.md).

Non-browser scope — Concurrent reads measure the service boundary directly. Use the Playwright test runner without a page fixture.

## Definition of done

- [ ] 1. L1/L2 requirements added or updated
- [ ] 2. Journeys updated at start
- [ ] 3. N/A — Concurrent reads measure the service boundary directly.
- [ ] 4. N/A — Concurrent reads measure the service boundary directly.
- [ ] 5. N/A — Concurrent reads measure the service boundary directly.
- [ ] 6. Detailed design written
- [ ] 7. Acceptance tests written and failing, then passing and `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated and pushed to `main`

## Notes

Parent — [034 — Operate and review the release safely](034-operate-and-review-the-release-safely.md). J26 in [journeys](../journeys.md) — Check performance under load. Block completion on missing prerequisite evidence or an unresolved acceptance failure.
