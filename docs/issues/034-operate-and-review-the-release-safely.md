# 034 — Operate and review the release safely

**Status:** Open · **Type:** Epic · **Journey:** n/a · **Effort:** 18 days

## Goal

Maintainers can diagnose failures and verify that access, performance and accessibility meet the release criteria.

## Dependencies

[008 — Block releases with incomplete rights](008-block-releases-with-incomplete-rights.md) · [016 — Count, reverse and finish personal practice](016-count-reverse-and-finish-personal-practice.md) · [017 — Reopen and revise one of two similar plans](017-reopen-and-revise-one-of-two-similar-plans.md) · [021 — Quarantine and discard only a damaged record](021-quarantine-and-discard-only-a-damaged-record.md) · [023 — Start real paused video on both devices](023-start-real-paused-video-on-both-devices.md) · [030 — Choose a starting point or resume from home](030-choose-a-starting-point-or-resume-from-home.md) · [031 — Clear all Sento work without affecting other data](031-clear-all-sento-work-without-affecting-other-data.md) · [032 — Restore playback and text tracks independently](032-restore-playback-and-text-tracks-independently.md) · [033 — Recover search and escape a missing lesson](033-recover-search-and-escape-a-missing-lesson.md)

## Requirements

[L2-015 Access boundaries and input safety](../specs/L2.md#l2-015-access-boundaries-and-input-safety) · [L2-017 Responsive layouts](../specs/L2.md#l2-017-responsive-layouts) · [L2-018 Keyboard and assistive technology](../specs/L2.md#l2-018-keyboard-and-assistive-technology) · [L2-019 Visual accessibility](../specs/L2.md#l2-019-visual-accessibility) · [L2-022 Performance and scale](../specs/L2.md#l2-022-performance-and-scale) · [L2-023 Service health and diagnosis](../specs/L2.md#l2-023-service-health-and-diagnosis)

## Design

[Operate each view](../detailed-designs/access/operate-each-view/README.md) · [Monitor delivery](../detailed-designs/operations/monitor-delivery/README.md) · [Control personal data](../detailed-designs/privacy/control-personal-data/README.md)


- HTML states — [publisher / forbidden](../mocks/pages/publisher/forbidden.html) · [health / default](../mocks/pages/health/default.html) · [health / resolved](../mocks/pages/health/resolved.html)
- Magic Patterns — [publisher / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=d4jSa9a2E6LeXEkWnz1rwC) · [health / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=r1qWofBnjxxj1AtzsHvxPy). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`
- Components — [table](../design-system/components/table.html) · [badge](../design-system/components/badge.html) · [alert](../design-system/components/alert.html)
- Patterns — [tables](../design-system/patterns/tables.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, PublisherPage, HealthPage for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests

Deny promotion by a reader. Initially the denied action changes the release. Verify a permitted release in isolation, simulate delivery loss and confirm two good probes restore the accessible status view. Use the child test commands below as the ATDD suite.

## Slices

- [ ] [035 — Restrict publication and enforce secure delivery](035-restrict-publication-and-enforce-secure-delivery.md) — L2-015.1, L2-015.2, L2-015.4 · Candidate checks only, release pending.
- [ ] [036 — Render untrusted text safely and reject unsafe builds](036-render-untrusted-text-safely-and-reject-unsafe-builds.md) — L2-015.3, L2-015.5 · Candidate checks only, release pending.
- [ ] [037 — Alert on sustained outages and record recovery](037-alert-on-sustained-outages-and-record-recovery.md) — L2-023.1, L2-023.2, L2-023.3 · Candidate checks only, release pending.
- [ ] [038 — Meet cold-load and interaction budgets](038-meet-cold-load-and-interaction-budgets.md) — L2-022.1, L2-022.2, L2-022.4 · local profile only, pending approved inputs
- [ ] [039 — Sustain concurrent public reads](039-sustain-concurrent-public-reads.md) — L2-022.3 · isolated candidate only, pending release evidence
- [ ] [040 — Operate every view by keyboard and screen reader](040-operate-every-view-by-keyboard-and-screen-reader.md) — L2-018.1, L2-018.2, L2-018.3, L2-018.4 Candidate evidence in 040. Review pending.
- [ ] [041 — Retain drafts across rotation and text enlargement](041-retain-drafts-across-rotation-and-text-enlargement.md) — L2-017.1, L2-017.2, L2-017.3 Candidate evidence in 041. Review pending.
- [ ] [042 — Verify contrast, touch targets and reduced motion](042-verify-contrast-touch-targets-and-reduced-motion.md) — L2-019.1, L2-019.2, L2-019.3, L2-019.4 Candidate evidence in 042. Review pending.
- [x] [047 — Keep the header visible](047-keep-the-header-visible.md) — L2-017.4
- [x] [051 — Apply the gold, coral and green palette](051-apply-the-gold-coral-and-green-palette.md) — L2-019.5

## Notes

Effort is the sum of the children. Use their criterion tests and [execution contract](implementation-plan.md) for acceptance. Start with the missing outcome in 035. Require green success, failure and recovery cases across all children before closing. External prerequisites apply to the children that link them.

## Review refresh status

The isolated review view shows the publisher loading status while an operator
refreshes the inventory or previews a correction. The form still performs the
original GET and the approval form still performs the authenticated POST. The
authenticated documents allow the static enhancement through its hash in
Content Security Policy. The missing-proof regression verifies the loading
status and hidden approval action while the corrected preview is pending.
