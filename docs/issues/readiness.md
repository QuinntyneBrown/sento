# Development readiness

Use the [implementation plan](implementation-plan.md) for order and each linked
issue for its requirements, designs, fixtures and acceptance commands. From a
clean checkout of current main with Node 22.18+ and Git, run the following
sequentially. Use Node 24 for parity with the initial reconciliation.

```sh
export TUTTI_NO_DEPLOY=1
npm ci
npx playwright install chromium
npm run readiness
npm test
```

Readiness runs the full Playwright suite, including implemented acceptance
tests, with four workers and isolated output under node_modules to keep transient
profiles out of the privacy scan. Avoid simultaneous runs. Use the unfiltered
command after integrating changes. Before pushing, also run the affected tests
and follow the plan's red, green, regression and remote verification rules.
The viewer alone cannot establish readiness.

Read the 39 rows in order. Each row identifies the issue and lists any criteria
without passing evidence in the spec named by that issue. Browser criteria need
390 and 1440 in light and dark using the existing matrix names. Non-browser
scope must be explicit. A skipped, failed, retried or unexpectedly passing
negative test cannot count. Missing coverage for a checked step 7 fails the run.
Resolve a red run before publishing. Use the failure details to distinguish
setup faults from a missing behavior.

- **Candidate** means all mapped criteria ran green with available development
  prerequisites. Check the actual route and fixture boundaries before reuse.
- **Isolated / integrate** means the checks pass but step 7 remains open.
  A tested peer can support another synthetic path while integration proceeds.
- **Develop or repair** means prerequisites are available and evidence is missing.
- **Wait for** lists unmet direct dependencies, including those waiting upstream.
  The runnable list includes every independent next task in plan order. Rerun
  after each integration. For example, once 026 passes, 027 and 029 can proceed
  independently if 008 still passes. A regression in 025 holds 026 and its
  descendants without blocking independent work.

The reporter uses the live suite, never a saved report or an issue status as
proof. Keep the criterion commands, full IDs, device groups and step 7 evidence
current. A green development run neither closes an issue nor earns journey
credit. Follow the full checklist and repeat against admitted resources.

For a launch use `--launch` to require an original catalog.json (kind catalog), its embedded guides, indexed resources and video bytes. The narrower `--release` checks individual rights packets. Both commands and publisher review enforce curriculum whenever a catalogue is present.

## Reconciliation through 0af5ad8

These notes supersede historical fixture descriptions for development only.
The live command takes precedence over this snapshot.

| Issues in plan order | Candidate evidence and remaining integration |
|---|---|
| 004, 005, 006 | The inventory gate checks signed synthetic records. The reader links the body-cue article to private practice. Repeat on admitted files. |
| 007, 008 | The isolated illustration preview and strict publisher tests exercise credit and denial. The 005 reader now displays the synthetic rendition. Repeat with the actual approved illustration when available. Keep 007 open. |
| 009, 010, 011 | Browse, Back and search share discovery. Five topic pairs exist. Some destination tests use substitutes. Repeat with real guide destinations and the launch catalogue. |
| 013, 014, 015 | Save, private practice handoff and adding to an existing plan use the candidate editor. Replace the guided disclosure preview with the real start in 026. |
| 016, 017, 018 | Revision tests now operate real progress checkboxes. Restart and profile checks cover local privacy. Repeat when guided storage lands. |
| 019, 020, 021 | The deletion peer is now a page object over the real dialog. Retry and damaged-record tests exercise candidate storage. Extend faults to guided writes and clear-all. |
| 023, 024, 025 | Both candidate clips share playback, seek, replay, practice, captions and transcript tests. Human audio and visual-action review remains open. |

Continue with 026 development on a green
baseline. For 026 use both original candidate clips, the five pairs and
synthetic outlines. Check disclosure and aborted starts against real storage.
Orders 22–39 follow the live graph. Keep the final audit dependent on all
preceding evidence. No approval, deployment or scheduler action follows from
this report.

## Restricted release evidence

No release bundle or reviewer attestations accompanied the baseline. Only use
explicitly authorized inputs outside the repository. For an optional read-only
inventory check set these environment variables to paths in the order below.
The reporter lists unset variables once and calls the existing strict gate
when all six are present. Invalid inputs keep release on hold. For restricted
diagnostics use the [release procedure](../detailed-designs/publication/release-material/README.md).

```sh
npm run release:check -- "$SENTO_DISTRIBUTION" "$SENTO_MANIFEST" "$SENTO_LEDGER" \
  "$SENTO_SIGNATURE" "$SENTO_REVIEWER_KEY" --launch "$SENTO_PROOFS"
```

Require the exact approved distribution and build manifest, independently
signed rights ledger and detached signature, independently trusted reviewer
public key and restricted proof directory. Verify actual licensed assets,
grant terms and rendered attribution. Test keys and fixtures cannot supply
these. Separately obtain signed editorial review including visual-action
transcripts, design and assistive technology reviews, supported-device
attestations, maintainer and service target confirmation and the final
revision evidence required by 046. Even a valid inventory cannot attest to
those reviews. Keep publication disabled pending the complete audit.
