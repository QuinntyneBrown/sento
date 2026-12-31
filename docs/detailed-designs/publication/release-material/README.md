# Release approved material

## Overview

A release candidate is an immutable set of public files awaiting approval. A rights ledger connects each file to its creator and permission to distribute it.

## Description

**Components and dependencies.** `ReleaseConsole` presents the interaction. `ReleaseGate.review` maps `Asset` to `Decision`. The [shared contracts](../../README.md) connect this feature to L2-004, L2-007, L2-025.

The build expands lesson references and enumerates shipped files including images, audio, video, captions and transcripts. It joins paths and digests to unique asset IDs. Each entry records creator, source, rights basis, evidence reference, allowed transformations, validity dates, required credit and placement. Original lessons record authorship. Restricted evidence remains outside the public bundle.

For L2-016.1, `npm run release:check -- <directory> <manifest> <ledger> <signature> <public-key>` checks an isolated candidate directory. The build manifest is a JSON array of assets with `id`, `path`, `sha256`, `kind` and `origin` (original or licensed). The ledger repeats these fields and adds `creator`, `source`, `rightsBasis`, `evidenceRef`, `credit` and an `author` for original lessons. The reviewer signs the exact ledger bytes with Ed25519. The release job supplies a trusted PEM public key independently of the candidate.

`ReleaseGate.review` checks the detached binary signature, reconciles both lists with the files on disk and reports blocking IDs or unlisted paths. A zero exit means the inventory matches. Licensed images also undergo the grant check below. A reviewer checks visible placement separately.

The gate compares the actual distribution and edits with the recorded grant at release time. A reviewer verifies visible attribution at the specified location. Missing proof, changed bytes, expiry or misplaced credit returns blocking asset IDs to the console. A corrected candidate repeats reconciliation and review. Only the authenticated release job promotes the reviewed digest after security and acceptance checks.

**Illustration review.** For L2-016.2 a licensed image manifest entry supplies the intended `channel` and `edit`. Its signed record adds `title`, `license` (matching `rightsBasis`), public `notice`, `placement` (currently `figcaption`) and `renditions`. Each rendition specifies `channel`, `edit`, `sha256`, a public `description` and the exact `credit` required by the record. Other placements require review before support.

A trusted record pairs each approved rendition digest with its edit and distribution channel. The review reads the candidate bytes before rendering. A channel mismatch, unlisted edit or unknown digest blocks that rendition. The reviewer can substitute the permitted resize and repeat the check. The article places the credit in the figure caption and links to the full notice. The public view receives only approved artwork and public attribution. An isolated preview uses the article example until the signed lesson is available.

For L2-016.3 the maintainer appends `--release <proof-directory>` to the inventory command for a publication decision. The restricted directory holds nonempty evidence files named by their signed `proofSha256`. A reviewer checks each referenced document and records `creditRequired` and, when required, `creditPlacement` and `creditVisible` after inspecting the rendered candidate. The signature binds this review to all asset hashes. A licensed record requires `distributionAllowed` and UTC `validFrom` and `expiresAt` timestamps in JavaScript ISO format. The interval includes the start and excludes the end.

The local release job calls `startPublisher` with fixed inventory paths, a trusted key, proof directory and isolated store. Only the holder of its temporary loopback URL can request approval. The console reloads corrected inputs for preview. Approval repeats the gate and compares the reviewed digest. The job stages verified bytes and the public manifest together in a new version directory and atomically replaces the local `live` pointer. Previous versions remain available. No public deployment occurs.

**Acceptance test design.** Each row names a proposed test in `tests/acceptance/release-material.spec.mjs`. The [test strategy](../../README.md) defines shared fixtures, objects and evidence.

| Test | Given, when, then | Setup and verification |
| --- | --- | --- |
| `L2-016.1` | Given a candidate release, when assets are reconciled with the inventory, then each has an identifier, creator, original source, rights basis, evidence reference and required credit and each original lesson has authorship recorded. | Compare build inventory with ledger both ways. Remove one author and check lesson ID in rejection. |
| `L2-016.2` | Given licensed material, when reviewed, then documented permissions cover distribution and any adaptations and required attribution is visible at the specified location. | Review transformed licensed image against grant. Inspect credit in rendered lesson and reject an unauthorized edit. |
| `L2-016.3` | Given missing evidence, expired permission or absent required credit, when release checks run, then publication is blocked with the offending asset ID until corrected. | Omit proof, expire a grant and hide credit separately. Check blocking ID then green decision on corrected candidate. |

## Requirements

| L2 ID | Refines (L1) | Requirement |
| --- | --- | --- |
| `L2-016` | `L1-007` | Inventory every shipped image, audio track, video, caption file and transcript alongside teaching content. |

## Diagrams

### C4 context

The publisher uses Sento to release approved material.

![Release approved material — C4 context](diagrams/c4-context.png)

### C4 container

The Sento publisher tools accesses candidate and rights ledger through Restricted build storage.

![Release approved material — C4 container](diagrams/c4-container.png)

### C4 component

`ReleaseConsole` delegates `Asset` processing to `ReleaseGate`.

![Release approved material — C4 component](diagrams/c4-component.png)

### Class structure

`Asset` carries the fields that `ReleaseGate` uses for this operation.

![Release approved material — Class structure](diagrams/class-structure.png)

### Rights and provenance

`L2-016` — The gate checks the candidate against permission evidence. It reports asset IDs for correction.

![Release approved material — Rights and provenance](diagrams/sequence-l2-016.png)

### Local first-lesson review

The loopback candidate redirects / to /lesson/body-cues. Reuse the article
figure and media credits patterns. Only the local server supplies a template
with the digest-checked example rendition. The reader attaches it after
validating the article and exercise. Credits return to the same lesson.
Show local example status outside the replaceable main region throughout.
Keep the unsigned inventory separate from the publisher and its proof store.
