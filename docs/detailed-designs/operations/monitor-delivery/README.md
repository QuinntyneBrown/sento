# Monitor delivery quality

## Overview

Delivery quality covers learner-visible response and service availability. A probe is a scheduled synthetic read of a known public resource. An incident groups repeated failures of one resource class.

## Description

**Components and dependencies.** `HealthConsole` presents the interaction. `HealthEvaluator.evaluate` maps `Sample` to `Verdict`. The [shared contracts](../../README.md) connect this feature to L2-002, L2-004, L2-006, L2-011.

The production build defers player code and video bytes until a lesson opens. Fixed dimensions reserve media space. A precomputed lowercase field index limits work per search. Local transactions update one plan and repaint its summary. The benchmark records browser version, host, release, cache policy, seed and raw timing samples. Sorted samples use nearest rank. Cold runs isolate caches. A failed budget blocks promotion and triggers profiling and a full rerun.

Every minute an independent worker checks catalogue schema, a known article heading and a playable video range. A timeout counts as a failure. Per class, consecutive failures reset on success and consecutive successes reset on failure. The third failure opens one incident. The second consecutive success closes it. An idempotent notification queue delivers each transition within two minutes and retries failed delivery. The console retains failure and recovery times with release and class.

The edge drops request bodies, raw paths, queries and identifiers before logging. Metrics aggregate counts and latency by resource class and release. Restricted operators see these aggregates and synthetic incidents. The monitoring store accepts only allowlisted fields.

**Acceptance test design.** Each row names a proposed test in `tests/acceptance/monitor-delivery.spec.mjs`. The [test strategy](../../README.md) defines shared fixtures, objects and evidence.

| Test | Given, when, then | Setup and verification |
| --- | --- | --- |
| `L2-022.1` | Given 30 cold loads per journey entry on a mobile browser with 4x CPU slowdown, 10 Mbps down, 2 Mbps up and 100 ms round trip, when measured, then 75th percentile largest contentful paint is at most 2.5 seconds and cumulative layout shift at most 0.1. | Run shaped mobile Chromium at home, guided and personal entry. Collect final paint and shift observations for each sample set. |
| `L2-022.2` | Given a seeded 1,000-item catalogue on that device, when performing 100 searches and 100 completion toggles, then the 95th percentile time to visible results or updated progress is at most 300 ms for each action. | Use fixed seed and alternating match sizes and Boolean checks. Measure input to first painted correct label for each series. |
| `L2-022.3` | Given 100 concurrent readers requesting 50 total catalogue and article reads per second for ten minutes, when measured at the service boundary, then 95th percentile response time stays below 500 ms and fewer than 1 percent of requests fail. | Drive isolated release with 100 readers sharing a paced 50 request/s queue split equally by class. Include timeouts in 30,000 attempts. |
| `L2-022.4` | Given a cold home visit, when inspecting transferred resources before interaction, then compressed transfer is at most 1 MiB and zero video body bytes are downloaded. | Inspect cold home transfer log through settled initial render. Sum encoded transfers and inspect media bytes. |
| `L2-023.1` | Given a synthetic probe every minute against catalogue, article and video delivery, when three consecutive checks of a resource fail, then an operator alert identifies resource class, time and release within two minutes of the third failure. | Advance probe clock by minutes with fail, fail, success then three failures per class. Check no early incident and deadline. |
| `L2-023.2` | Given an active incident, when two consecutive probes succeed, then the incident resolves within two minutes and failure and recovery times remain visible to operators. | Inject success, failure then two successes into open incident. Check single closure and retained timestamps. |
| `L2-023.3` | Given synthetic private strings in requests, when inspecting metrics, logs and alerts, then no raw query, goal, request body, reflection or learner identifier appears and failure counts and latency remain available by resource class. | Send synthetic markers through isolated edge. Inspect all sinks for absence and compare aggregate counts and histogram samples. |

## Requirements

| L2 ID | Refines (L1) | Requirement |
| --- | --- | --- |
| `L2-022` | `L1-010` | Benchmark a production build against a documented repeatable workload. |
| `L2-023` | `L1-010` | Detect service degradation without collecting personal content. |

## Diagrams

### C4 context

The operator uses Sento to monitor delivery quality.

![Monitor delivery quality — C4 context](diagrams/c4-context.png)

### C4 container

The Sento operator tools accesses aggregate measurements through Restricted metrics store.

![Monitor delivery quality — C4 container](diagrams/c4-container.png)

### C4 component

`HealthConsole` delegates `Sample` processing to `HealthEvaluator`.

![Monitor delivery quality — C4 component](diagrams/c4-component.png)

### Class structure

`Sample` carries the fields that `HealthEvaluator` uses for this operation.

![Monitor delivery quality — Class structure](diagrams/class-structure.png)

### Performance and scale

`L2-022` — The evaluator groups measurements by workload before applying the corresponding budget.

![Monitor delivery quality — Performance and scale](diagrams/sequence-l2-022.png)

The development profile uses the native modules served on loopback. Each entry
gets 30 new contexts per viewport and theme. CDP applies 4× CPU, 100 ms
latency and 1,250,000/250,000 bytes per second down/up. Report the last LCP
and maximum CLS session window through network idle. Count encoded bytes
including headers even without compression. Inspect video body chunks separately.

The sample42 catalogue extends the candidate to 1,000 cards for interaction
tests. Alternate broad and single results, then toggle a saved exercise in
IndexedDB. Time from pointer down or key down through the frame after the
correct visible label appears. Keep raw measurements in the Playwright output
directory. No learner data or client instrumentation ships with the benchmark.

For public reads, 100 independent keep-alive clients share 30,000 slots
spaced 20 ms apart on a monotonic clock. Each gets one turn every two
seconds and alternates between the catalogue and one of five article JSON
files. The client pins IPv4 loopback and follows no redirects. Measure
dispatch through the last byte and comparison with the expected file.
Count non-200 responses, wrong content and 1.8 s timeouts as failures.
Include failed timings in the nearest-rank p95. Reject a missed window or
one second of scheduling backlog. This measures the local HTTP boundary
and excludes production infrastructure, TLS and Internet latency.

### Service health and diagnosis

`L2-023` — A probe updates one resource class. The evaluator distinguishes an open incident from sustained recovery.

![Monitor delivery quality — Service health and diagnosis](diagrams/sequence-l2-023.png)

## Local rehearsal

Run the [operator console](../../../../README.md#rehearse-delivery-health-locally) against the isolated example origin. The worker reads the catalogue, the Body cues example heading and the first 32 bytes of the Focus MP4. It rejects redirects, missing schema, invalid ranges and timeouts. The separate HTTPS console reads only process-local state. Each alert carries a stable key for the release, resource, time and transition. Delivery failures retry on the next minute. Retain the first failure, opening and resolution times for the session.

The request observer maps known paths to catalogue, article or video classes. Count responses and failures in four latency bands with boundaries at 100, 500 and 1000 ms. Retain at most 300 diagnostic samples. Keep paths, query strings, headers and bodies out of all sinks. Before operational sign-off, confirm the independent scheduler, durable incident retention, notification delivery and operator access on the approved infrastructure.
