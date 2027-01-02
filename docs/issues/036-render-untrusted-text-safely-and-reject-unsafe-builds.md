# 036 — Render untrusted text safely and reject unsafe builds

**Status:** Open · **Type:** Slice · **Journey:** J23 · **Effort:** 1 day

## Goal

Check secure connections, safe input handling and publishing permissions. Use inert markers and dated scan fixtures.

## Dependencies

[035 — Restrict publication and enforce secure delivery](035-restrict-publication-and-enforce-secure-delivery.md) · [017 — Reopen and revise one of two similar plans](017-reopen-and-revise-one-of-two-similar-plans.md)

## Requirements

[L2-015 Access boundaries and input safety](../specs/L2.md#l2-015-access-boundaries-and-input-safety)

## Design

[Control personal data](../detailed-designs/privacy/control-personal-data/README.md)

- HTML states — [library / results](../mocks/pages/library/results.html) · [editor / default](../mocks/pages/editor/default.html) · [plan / default](../mocks/pages/plan/default.html)
- Magic Patterns — [library / results](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=fmdyWsRkq7pM2TzQSyPmQr) · [editor / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=kpsBUynsK9D8mTcRpEnJhB) · [plan / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=emRabikdBkChQNXCjaCXqK). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`, `--color-danger-fg`, `--space-4`, `--color-success-fg`
- Components — [card](../design-system/components/card.html) · [chip](../design-system/components/chip.html) · [text-field](../design-system/components/text-field.html) · [form-field](../design-system/components/form-field.html) · [textarea](../design-system/components/textarea.html) · [checkbox](../design-system/components/checkbox.html) · [progress-bar](../design-system/components/progress-bar.html)
- Patterns — [navigation](../design-system/patterns/navigation.html) · [forms](../design-system/patterns/forms.html) · [feedback](../design-system/patterns/feedback.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, DiscoveryPage, Card, PlanEditor, PersonalPlanPage for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially an unsafe report passes the gate. Reject it by finding, remediate and rerun while checking literal rendering and no unexpected requests.

### L2-015.3

Given markup or script payloads in search, goals or restored records, when rendered, then no code executes or external request fires and text is displayed literally or rejected with an explanation.

Use inert markup markers and a controlled event sentinel in each input and stored fixture. Assert literal text or explanation, zero events and zero outbound calls. Replace with valid text.

`npx playwright test tests/acceptance/control-personal-data.spec.mjs -g 'L2-015.3'`

### L2-015.5

Given a release candidate, when reviewers examine applicable OWASP Top 10 risks and scans dependencies and client assets, then each risk has a documented control or exclusion reason and no unresolved high or critical findings remain.

Attach dated risk register and dependency and bundle reports. Seed a failing report then clear after remediation.

`npx playwright test tests/acceptance/control-personal-data.spec.mjs -g 'L2-015.5'`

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

Parent — [034 — Operate and review the release safely](034-operate-and-review-the-release-safely.md). J23 in [journeys](../journeys.md) — Review access controls. Block completion on missing prerequisite evidence or an unresolved acceptance failure.

## Verification

Search and restored goals already rendered literally. The chooser still used an HTML sink and an invalidated review still switched the live version. Verify DOM construction, zero marker events and calls, missing controls, stale or mismatched reports, high and critical findings and corrected approval. See the dated register in the linked design. Repeat with independent findings and approved 035 and 017 inputs.

Run the mapped Playwright cases above across both sizes and themes, then run `npm run readiness` and `npm test` on the same revision. The local cases pass. Keep release and independent design and device review open.
