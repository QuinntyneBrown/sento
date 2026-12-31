# 049 — Deploy the latest build locally

**Status:** Completed · **Type:** Slice · **Journey:** J28 · **Effort:** 1 day

## Goal

Run `npm run deploy:local` to review the current Sento checkout on this computer.

## Dependencies

None.

## Requirements

[L2-024.4](../specs/L2.md#l2-024-journey-regression-tests) — Serve the current application over loopback HTTPS and print the local URL.

## Design

[Verify both journeys](../detailed-designs/verification/verify-journeys/README.md#local-deployment)

## Definition of done

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI) — N/A, command only
- [x] 4. HTML mocks match the design (UI) — N/A, command only
- [x] 5. Design system updated (UI) — N/A, command only
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

Non-browser scope — Check the npm process, HTTP redirect and served bytes directly.

### L2-024.4

`npx playwright test tests/acceptance/deploy-locally.spec.mjs -g 'L2-024.4'`

## Verification

The command above first failed with npm’s missing script error. After registration,
the same test passed with an edited copy of `app/home.js`. Both ports must be free.
`npm test` passed.

## Isolated readiness rehearsal

With `TUTTI_NO_DEPLOY=1`, the startup acceptance test runs the copied checkout
on ephemeral loopback ports. It still verifies the HTTP redirect, HTTPS
response and current checkout bytes. The standard local startup uses ports
4322 and 4323. Pass `--ephemeral` after `npm run deploy:local --` to allocate
separate ports for a local rehearsal.
