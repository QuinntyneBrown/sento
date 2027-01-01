# 037 — Alert on sustained outages and record recovery

**Status:** Open · **Type:** Slice · **Journey:** J25 · **Effort:** 3 days

## Goal

Investigate alerts and confirm recovery without inspecting learner data. Drive synthetic probes using a controlled clock.

## Dependencies

[035 — Restrict publication and enforce secure delivery](035-restrict-publication-and-enforce-secure-delivery.md) · [023 — Start real paused video on both devices](023-start-real-paused-video-on-both-devices.md)

## Requirements

[L2-023 Service health and diagnosis](../specs/L2.md#l2-023-service-health-and-diagnosis)

## Design

[Monitor delivery](../detailed-designs/operations/monitor-delivery/README.md)

- HTML states — [health / default](../mocks/pages/health/default.html) · [health / resolved](../mocks/pages/health/resolved.html) · [health / error](../mocks/pages/health/error.html) · [service / maintenance](../mocks/pages/service/maintenance.html)
- Magic Patterns — [health / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=r1qWofBnjxxj1AtzsHvxPy). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`
- Components — [table](../design-system/components/table.html) · [alert](../design-system/components/alert.html) · [error-page](../design-system/components/error-page.html)
- Patterns — [tables](../design-system/patterns/tables.html) · [empty-error](../design-system/patterns/empty-error.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, HealthPage for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially the third failure raises no alert. Keep the incident active after one success, resolve after two and inspect redacted history. Retry a failed dashboard refresh.

### L2-023.1

Given a synthetic probe every minute against catalogue, article and video delivery, when three consecutive checks of a resource fail, then an operator alert identifies resource class, time and release within two minutes of the third failure.

Advance probe clock by minutes with fail, fail, success then three failures per class. Check no early incident and deadline.

`npx playwright test tests/acceptance/monitor-delivery.spec.mjs -g 'L2-023.1'`

### L2-023.2

Given an active incident, when two consecutive probes succeed, then the incident resolves within two minutes and failure and recovery times remain visible to operators.

Inject success, failure then two successes into open incident. Check single closure and retained timestamps.

`npx playwright test tests/acceptance/monitor-delivery.spec.mjs -g 'L2-023.2'`

### L2-023.3

Given synthetic private strings in requests, when inspecting metrics, logs and alerts, then no raw query, goal, request body, reflection or learner identifier appears and failure counts and latency remain available by resource class.

Send synthetic markers through isolated edge. Inspect all sinks for absence and compare aggregate counts and histogram samples.

`npx playwright test tests/acceptance/monitor-delivery.spec.mjs -g 'L2-023.3'`

Write each named case first. Confirm red on the missing outcome, fix setup errors or investigate unexpected passes before coding, then make the smallest passing change. Rerun, refactor and record green results and regressions under the [execution contract](implementation-plan.md).

## Definition of done

- [ ] 1. L1/L2 requirements added or updated
- [ ] 2. Journeys updated at start
- [ ] 3. Magic Patterns design confirmed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [ ] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing and `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated and pushed to `main`

## Notes

Parent — [034 — Operate and review the release safely](034-operate-and-review-the-release-safely.md). J25 in [journeys](../journeys.md) — Detect delivery outages. Block completion on missing prerequisite evidence or an unresolved acceptance failure.

## Verification

The health view initially returned 404 in all three cases. The isolated operator console now covers failed and malformed reads, third-failure alerts, retry delivery, uninterrupted two-success recovery, refresh retry and private-marker exclusion with histogram checks. Confirm 035 and 023 release prerequisites and independent scheduling, persistent history and notification routing before sign-off.

Run the mapped Playwright cases above across both sizes and themes, then run `npm run readiness` and `npm test` on the same revision. The local cases pass. Keep release and independent design and device review open.

## Access and refresh states

The isolated Health view renders the reference access heading and contact
instructions for an unauthenticated request. It retains the 401 Basic
challenge, no-store response and independent operator origin. The response
contains no delivery metrics or incident data.

Authenticated Refresh and Try again show the delivery loading status and
skeletons during the form navigation. The focused tests hold form submission
after activation to verify the pending view, then repeat the normal recovery.

## Match the health mocks

The Health view now follows the six health mocks at 390 and 1440 in both
themes. Each resource card shows its status with an icon and its latest reading.
Incident history uses one line per incident with UTC times. The load review line
gives the p95 latency and error rate over the recorded reads. An outage offers
Retry in place of Try again.

Two controls have no place in the mocks, so they stay out of the resting layout:

- Refresh appears when the page is hovered or the button takes focus.
- The counts for each resource open from the line "One probe per minute.
  Aggregate latency and failures only."

An older incident names its day so it can't be read as current. The mocks mark
Home as active although Health belongs to no learner section. The page repeats
that styling without `aria-current`.

Each incident is one run of text. Separate time elements shifted a separator
by less than a pixel from the [health mock](../mocks/pages/health/default.html).
An older time still names its day.

The opening, first failure and recovery times follow that line as visually hidden
`time` elements with full dates, so scripts and screen readers can read them.
The L2-023.2 test checks their `datetime` values.
