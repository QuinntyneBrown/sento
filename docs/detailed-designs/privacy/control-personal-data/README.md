# Control personal data

## Overview

A browser profile is the local storage boundary. Anyone using the same profile can read its plans. A reflection prompt invites private thought and has no response control.

## Description

**Components and dependencies.** `PrivacyPanel` presents the interaction. `ProfileGuard.confirm` maps `Removal` to `RemovalResult`. The [shared contracts](../../README.md) connect this feature to L2-015, L2-021.

Before any first write, the panel explains local persistence, shared access, loss on clearing browser data and avoidance of sensitive details. Prompts have no field, recorder or upload. A private route resolves an opaque fragment key locally. A miss shows a generic unavailable view with a link to the plan list. The guard validates each record before display and never sends values to diagnostics.

Opening a plan moves to `/plans#plan-<uuid>`. The browser sends only the public path to the server. The view checks the fragment against the local plan keys before rendering a single validated card. A missing or invalid key displays the same alert and return link. The list reads the current profile again on return.

A confirmation dialog names the plan and explains permanent loss. Cancel closes without a transaction. Confirm deletes one key or clears both Sento stores atomically. Clearing both stores also removes the offline copy of the plan views, which never holds learner records. After commit the guard drops matching drafts and cached views, broadcasts invalidation without values and replaces the route. History traversal and page restoration recheck storage before displaying details. A failed delete keeps the selection pending. Clear all leaves unrelated data intact.

For one plan, show the selected exercises alongside the goal. The plans page keeps the selected snapshot in memory. Read its key again within the delete transaction and compare the saved version before deleting. A mismatch requires a fresh choice. Escape aborts pending work. Retry keeps the original snapshot. On commit, remove the card, focus the status and notify other views to refresh from storage without losing unrelated draft input.

The public origin serves reads over HTTPS. Transport redirects precede form rendering. HSTS and a response policy restricting scripts, connections and media to self block unapproved origins. Object embedding and base overrides are disabled. Text nodes display search and local strings. Schema checks reject unexpected fields and unsafe resource paths. Publication uses a separate authenticated maintainer role and short-lived build credentials outside client assets. Any write gateway checks identity before role and rejects anonymous or unauthorized requests with 401 or 403 respectively.

The personal editor and guided start share a disclosure directly before the primary action. Both show it on every visit so the browser needs no acknowledgement record. The guided fixture exposes the start control until issue 026 supplies the real flow.

The video follow-up links to the same exercise as direct practice. Render its optional question as text with a private thought invitation. Finishing needs no form, permission, network request or storage operation.

**Acceptance test design.** Each row names a proposed test in `tests/acceptance/control-personal-data.spec.mjs`. The [test strategy](../../README.md) defines shared fixtures, objects and evidence.

| Test | Given, when, then | Setup and verification |
| --- | --- | --- |
| `L2-013.1` | Given a reflection prompt, when inspected, then it invites private thought and provides no answer field, recording or upload control. | Inspect each prompt including video follow-up. Check no editable answer, capture or file input. |
| `L2-013.2` | Given first save, when the learner reviews the form, then it explains local storage, shared-profile visibility, loss on clearing data and the need to avoid sensitive details before submission. | Inspect disclosure before guided start and personal submit in separate clean profiles. |
| `L2-013.3` | Given a synthetic unique goal, when created, edited and revisited, then persisted learner records contain only plan IDs, goals, resource IDs and completion states and the goal value never appears in network traffic, URLs, logs, analytics or repository files. | Generate two unique in-memory canaries. Inspect storage keys and values, outgoing requests, history, console, telemetry and worktree after create, edit and reopen. Report Boolean matches only. |
| `L2-013.4` | Given a second clean profile, when it opens the same plan route, then no private details appear and the learner can return to their own plan list. | Open P fragment in isolated profile Q. Check generic message and navigate to empty list. |
| `L2-014.1` | Given two saved plans, when deletion of one is cancelled, then both remain unchanged. | Cancel P removal then reopen P and Q and compare summaries. |
| `L2-014.2` | Given confirmation naming the selected plan and warning of permanent loss, when deletion succeeds, then its record disappears from storage and Back and reload cannot restore it while the other plan remains. | Confirm P by name. Inspect key absence then Back and reload. Reopen Q. |
| `L2-014.3` | Given guided and personal progress, when clear-all is confirmed, then all Sento learner records disappear after reload and unrelated site data is unchanged. | Seed G, P and unrelated sentinel. Confirm clear and inspect sentinel and empty list after reload. |
| `L2-015.1` | Given an anonymous reader or authenticated nonpublisher, when attempting to modify published content, then no change occurs and any exposed write endpoint rejects the request with 401 or 403 respectively. | Exercise configured policy with anonymous and reader fixtures. Compare published digest before and after denied writes and inspect status where exposed. |
| `L2-015.2` | Given a release candidate, when publisher access is checked, then only authenticated authorized maintainers can publish and no privileged credential is present in client assets. | Review role matrix with publisher and reader identities. Scan built files for credential patterns and verify authorized promotion in isolation. |
| `L2-015.3` | Given markup or script payloads in search, goals or restored records, when rendered, then no code executes or external request fires and text is displayed literally or rejected with an explanation. | Use inert markup markers and a controlled event sentinel in each input and stored fixture. Assert literal text or explanation, zero events and zero outbound calls. Replace with valid text. |
| `L2-015.4` | Given an insecure transport request or a script from an unapproved origin, when loading production, then navigation upgrades to HTTPS before learner input and the script is blocked. | Navigate from HTTP on production-equivalent origin. Check redirect chain before input and policy violation for controlled foreign script. Verify approved bundle loads. Repeat read-only on production for release. |
| `L2-015.5` | Given a release candidate, when reviewers examine applicable OWASP Top 10 risks and scans dependencies and client assets, then each risk has a documented control or exclusion reason and no unresolved high or critical findings remain. | Attach dated risk register and dependency and bundle reports. Seed a failing report then clear after remediation. |

## Requirements

| L2 ID | Refines (L1) | Requirement |
| --- | --- | --- |
| `L2-013` | `L1-006` | Limit persistence to the local progress required by A2. |
| `L2-014` | `L1-006` | Provide intentional deletion with clear consequences. |
| `L2-015` | `L1-006` | Keep public reading separate from publishing and treat local data as untrusted. |

## Diagrams

### C4 context

The learner uses Sento to control personal data.

![Control personal data — C4 context](diagrams/c4-context.png)

### C4 container

The Sento web app accesses local profile through IndexedDB.

![Control personal data — C4 container](diagrams/c4-container.png)

### C4 component

`PrivacyPanel` delegates `Removal` processing to `ProfileGuard`.

![Control personal data — C4 component](diagrams/c4-component.png)

### Class structure

`Removal` carries the fields that `ProfileGuard` uses for this operation.

![Control personal data — Class structure](diagrams/class-structure.png)

### Private reflection and storage

`L2-013` — The local lookup resolves a fragment without sending the goal. A miss returns a generic route to the list.

![Control personal data — Private reflection and storage](diagrams/sequence-l2-013.png)

### Removal and control

`L2-014` — Confirmation binds the deletion scope. The view discards cached details only after commit.

![Control personal data — Removal and control](diagrams/sequence-l2-014.png)

### Access boundaries and input safety

`L2-015` — The public shell accepts approved script sources. The browser blocks an unapproved origin.

![Control personal data — Access boundaries and input safety](diagrams/sequence-l2-015.png)

## Local build review, 2026-12-31

The trusted job supplies a restricted JSON file via the publisher's security option or SENTO_SECURITY_REPORT for `--launch`. A rights-only check does not authorize launch. Bind the report to SHA-256 hex digests of the exact manifest and package-lock.json with fields manifest and lock. Use an ISO UTC date including milliseconds. Renew after seven days or any input change. Keep the report outside public files. The tests model this trust boundary with synthetic data.

Record risks A01 through A10 as objects with a control or an exclusion reason. Include dependencies and bundle findings as arrays with id, lowercase severity and Boolean resolved. Review each finding with the scanner owner. Missing evidence, malformed rows, unresolved high or critical findings and detected credential patterns block promotion. Repeat at approval.

| OWASP risk | Candidate control and remaining review |
|---|---|
| A01 Access | Check temporary role and origin before promotion. Confirm production provisioning. |
| A02 Configuration | Restrict script origins, objects and frames. Verify headers on the release host. |
| A03 Supply chain | Install from lockfile and audit dependencies. Review scanner evidence for the final build. |
| A04 Cryptography | Use HTTPS and Ed25519 inventory verification. Confirm certificate trust independently. |
| A05 Injection | Validate catalogue paths and render goals and titles as text nodes. |
| A06 Design | Separate public reads from the review service. Stage changes before switching live versions. |
| A07 Authentication | Expire random role tokens after fifteen minutes. Review identity lifecycle before release. |
| A08 Integrity | Verify the signed inventory and hash each snapshot file. Protect report inputs separately. |
| A09 Logging | Exclude learner content. Verify the operator sinks in 037. |
| A10 Exceptional conditions | Deny promotion on missing files, invalid evidence or a changed candidate. |

Local scan results on this date: npm audit reported zero vulnerabilities across three dependencies. L2-015.2 scanned the app and synthetic public files for private-key, bearer and token patterns. No matches were detected. Repeat with an independent reviewer on approved assets. Pattern checks cannot establish the absence of every secret.
