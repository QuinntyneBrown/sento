# 035 — Restrict publication and enforce secure delivery

**Status:** Open · **Type:** Slice · **Journey:** J22 · **Effort:** 2 days

## Goal

Check secure connections, safe input handling and publishing permissions. Use isolated reader and maintainer roles on a production-equivalent origin.

## Dependencies

[008 — Block releases with incomplete rights](008-block-releases-with-incomplete-rights.md) · [030 — Choose a starting point or resume from home](030-choose-a-starting-point-or-resume-from-home.md)

## Requirements

[L2-015 Access boundaries and input safety](../specs/L2.md#l2-015-access-boundaries-and-input-safety)

## Design

[Control personal data](../detailed-designs/privacy/control-personal-data/README.md)

- HTML states — [publisher / forbidden](../mocks/pages/publisher/forbidden.html) · [publisher / success](../mocks/pages/publisher/success.html) · [service / forbidden](../mocks/pages/service/forbidden.html)
- Magic Patterns — [publisher / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=d4jSa9a2E6LeXEkWnz1rwC). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`
- Components — [table](../design-system/components/table.html) · [badge](../design-system/components/badge.html) · [error-page](../design-system/components/error-page.html)
- Patterns — [tables](../design-system/patterns/tables.html) · [empty-error](../design-system/patterns/empty-error.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, PublisherPage for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially reader promotion is allowed. Verify denial and unchanged digest, then use the authorized role over HTTPS. Require read-only transport confirmation before release.

### L2-015.1

Given an anonymous reader or authenticated nonpublisher, when attempting to modify published content, then no change occurs and any exposed write endpoint rejects the request with 401 or 403 respectively.

Exercise configured policy with anonymous and reader fixtures. Compare published digest before and after denied writes and inspect status where exposed.

`npx playwright test tests/acceptance/control-personal-data.spec.mjs -g 'L2-015.1'`

### L2-015.2

Given a release candidate, when publisher access is checked, then only authenticated authorized maintainers can publish and no privileged credential is present in client assets.

Review role matrix with publisher and reader identities. Scan built files for credential patterns and verify authorized promotion in isolation.

`npx playwright test tests/acceptance/control-personal-data.spec.mjs -g 'L2-015.2'`

### L2-015.4

Given an insecure transport request or a script from an unapproved origin, when loading production, then navigation upgrades to HTTPS before learner input and the script is blocked.

Navigate from HTTP on production-equivalent origin. Check redirect chain before input and policy violation for controlled foreign script. Verify approved bundle loads. Repeat read-only on production for release.

`npx playwright test tests/acceptance/control-personal-data.spec.mjs -g 'L2-015.4'`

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

Parent — [034 — Operate and review the release safely](034-operate-and-review-the-release-safely.md). J22 in [journeys](../journeys.md) — Review access controls. Block completion on missing prerequisite evidence or an unresolved acceptance failure.

## Verification

An anonymous POST returned 200 and both origins used HTTP at baseline. The loopback rehearsal now checks 401/403 against an unchanged live pointer, temporary maintainer access, asset patterns, HTTPS upgrade, HSTS and foreign script rejection. Confirm production transport read-only and review role provisioning after 008 and 030 approval.

Run the mapped Playwright cases above across both sizes and themes, then run `npm run readiness` and `npm test` on the same revision. The local cases pass. Keep release and independent design and device review open.
