# 033 — Recover search and escape a missing lesson

**Status:** Open · **Type:** Slice · **Journey:** J20 · **Effort:** 1 day

## Goal

Retry a search or return to the plan from a missing lesson. Disconnect during a filtered search.

## Dependencies

[028 — Resume, review and reopen completed steps](028-resume-review-and-reopen-completed-steps.md) · [010 — Search within a topic and clear zero results](010-search-within-a-topic-and-clear-zero-results.md)

## Requirements

[L2-020 Missing and unreachable resources](../specs/L2.md#l2-020-missing-and-unreachable-resources)

## Design

[Retry an action](../detailed-designs/recovery/retry-an-action/README.md)

- HTML states — [library / error](../mocks/pages/library/error.html) · [article / error](../mocks/pages/article/error.html) · [service / offline](../mocks/pages/service/offline.html) · [outline / default](../mocks/pages/outline/default.html)
- Magic Patterns — [library / error](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=jKbGfcCTr1qy8c5DBDd8u8) · [article / error](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=kt9yCtYCqKmUGgFVvtr2yW) · [outline / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=fWdEPrMGh4m2q59vDsQnUF). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`
- Components — [card](../design-system/components/card.html) · [chip](../design-system/components/chip.html) · [text-field](../design-system/components/text-field.html) · [breadcrumb](../design-system/components/breadcrumb.html) · [link](../design-system/components/link.html) · [error-page](../design-system/components/error-page.html) · [stepper](../design-system/components/stepper.html) · [progress-bar](../design-system/components/progress-bar.html)
- Patterns — [navigation](../design-system/patterns/navigation.html) · [content](../design-system/patterns/content.html) · [empty-error](../design-system/patterns/empty-error.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, DiscoveryPage, Card, LessonPage, OutlinePage for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially retry clears the topic. Reconnect and compare titles, then follow a missing guide link and return to its unchanged outline or discovery.

### L2-020.1

Given an interrupted catalogue request, when loading fails, then an accessible error replaces the loading indicator and retry after reconnection restores the same query and topic.

Abort catalogue fetch with active empathy filter and search. Restore route and retry. Compare matching titles.

`npx playwright test tests/acceptance/retry-an-action.spec.mjs -g 'L2-020.1'`

### L2-020.2

Given an unknown lesson link, when opened, then an unavailable message offers discovery and a route back to the originating plan without marking completion.

Use missing step ID in G. Check both escape links and unchanged outline count.

`npx playwright test tests/acceptance/retry-an-action.spec.mjs -g 'L2-020.2'`

Write each named case first. Confirm red on the missing outcome, fix setup errors or investigate unexpected passes before coding, then make the smallest passing change. Rerun, refactor and record green results and regressions under the [execution contract](implementation-plan.md).

## Definition of done

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [ ] 3. Magic Patterns design confirmed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing and `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated and pushed to `main`

## Verification

On `78f1ee4` the new 390 light case failed because filtered discovery lacked refresh and unknown steps showed a generic plan error without discovery. The criterion commands above pass across both themes and sizes on the synthetic candidate. Filtered results survive interrupted refresh and Back. Missing guided lessons offer both exits without changing progress.

Regression commands are `npm run readiness` (including the full implemented acceptance suite) and `npm test`. Existing components and tokens cover this interaction, so step 5 needs no new primitives. Keep steps 3–4 and closure open for independent frame and mock review, admitted content with rights and editorial evidence, assistive technology and real devices. No release or journey credit.

## Notes

Parent — [022 — Learn by video and finish a guided plan](022-learn-by-video-and-finish-a-guided-plan.md). J20 in [journeys](../journeys.md) — Recover missing content. Block completion on missing prerequisite evidence or an unresolved acceptance failure.

## Catalogue loading appearance

The pending Explore view uses the three decorative placeholders from the
[library loading mock](../mocks/pages/library/loading.html). It keeps the
single loading announcement and the disabled search control. The placeholders
leave when the catalogue resolves or the error replaces the loading state.

The L2-020.1 test holds a real catalogue request and checks the loading state
on both journey viewports and themes. All four cases initially found zero
placeholders. All eight L2-020.1 cases then passed, including interruption,
retry, and restoration of the learner's filtered results.

## Loading and error layout parity

Guided plans, outlines and lessons reserve their approved layout while a
response is pending. The outline names its step count and time once the
catalogue arrives. A guided lesson names its step number.

A dropped connection shows Retry as the only action. A lesson that
can't open shows This lesson has moved with Try again, its outline when one
teaches it, and Explore. A lesson the release doesn't list offers no retry,
because another request can't restore it. Screen readers also hear Lesson
unavailable.

An interrupted guided step stays on its lesson with Retry step. Back to outline
carries the unsaved step, and the outline shows the
[failed outline mock](../mocks/pages/outline/failed.html?chrome=0) with the same
retry. The address holds only the step ID. The retry runs once, and only while
that step is still next.

The L2-020.1 and L2-020.2 layout regressions hold or abort one response, check
the copy and actions, then recover.

An unknown address returns 404 with the
[Page not found view](../mocks/pages/service/default.html?chrome=0) and links to
Explore and Home. Missing data and media keep an empty 404.

## Service pages

Four more [service mocks](../mocks/pages/service/error.html) now answer real
conditions on the candidate:

- A page that can't be read returns 500 with Sento couldn't respond.
- `/health` and `/review` return 403 with Access restricted. The operator tools
  keep their own origins.
- `node tools/candidate.mjs --maintenance` returns 503 and Retry-After for
  Explore, guides, lessons and exercises. Home and My plans stay open.
- A browser without modules, modal dialogs, IndexedDB or the other shared
  features is sent to `/unsupported`. Someone who carries on isn't sent back.

The pages style Home as the mocks do and announce no current section.

## Saved plans without a connection

The [offline mock](../mocks/pages/service/offline.html) says saved plans can
still be reviewed offline, and now they can. The first save registers
`app/offline.js`. It keeps the home and plan views, the catalogue and the
exercises that plans name. It keeps no goals, progress or other learner records.

- With a connection every request still goes to the server. Opening My plans
  renews the copy.
- Without one, Home and My plans open from the copy. Other pages show You're
  offline with a way to My plans.
- Explore keeps its own message when a refresh fails.
- Clear all data removes the copy and the worker.

The first L2-020.1 offline run failed in all four cases because nothing
answered without a connection. The copy only starts after a save, so a browser
that has never saved a plan shows its own offline page. So does one that can
reach a network but not Sento.
