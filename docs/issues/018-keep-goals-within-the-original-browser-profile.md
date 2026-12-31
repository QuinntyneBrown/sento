# 018 — Keep goals within the original browser profile

**Status:** Blocked · **Type:** Slice · **Journey:** J13 · **Effort:** 2 days

## Goal

Understand shared browser storage before saving and reflect without recording answers. Use in-memory synthetic markers only.

## Dependencies

[017 — Reopen and revise one of two similar plans](017-reopen-and-revise-one-of-two-similar-plans.md) · [010 — Search within a topic and clear zero results](010-search-within-a-topic-and-clear-zero-results.md)

## Requirements

[L2-013 Private reflection and storage](../specs/L2.md#l2-013-private-reflection-and-storage)

## Design

[Control personal data](../detailed-designs/privacy/control-personal-data/README.md)

- HTML states — [plans / empty](../mocks/pages/plans/empty.html) · [plan / error](../mocks/pages/plan/error.html) · [editor / edit](../mocks/pages/editor/edit.html) · [library / default](../mocks/pages/library/default.html)
- Magic Patterns — [plans / empty](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=qtGGuEQ1KWrGkNpLRnw1Vh) · [plan / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=emRabikdBkChQNXCjaCXqK) · [editor / edit](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=uq6iYgm9y1ME37tFoyQnGV) · [library / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=g2jPmEyc41eLXj3HJZGpzP). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`, `--color-danger-fg`, `--space-4`, `--color-success-fg`
- Components — [card](../design-system/components/card.html) · [empty-state](../design-system/components/empty-state.html) · [progress-bar](../design-system/components/progress-bar.html) · [checkbox](../design-system/components/checkbox.html) · [form-field](../design-system/components/form-field.html) · [textarea](../design-system/components/textarea.html) · [chip](../design-system/components/chip.html) · [text-field](../design-system/components/text-field.html)
- Patterns — [empty-error](../design-system/patterns/empty-error.html) · [feedback](../design-system/patterns/feedback.html) · [forms](../design-system/patterns/forms.html) · [navigation](../design-system/patterns/navigation.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, PlansPage, PersonalPlanPage, PlanEditor, DiscoveryPage, Card for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially the foreign fragment lacks a safe return link. Return to the empty list, reopen in the owner profile and verify the edited record without leaking markers.

### L2-013.3

Given a synthetic unique goal, when created, edited and revisited, then persisted learner records contain only plan IDs, goals, resource IDs and completion states and the goal value never appears in network traffic, URLs, logs, analytics or repository files.

Generate two unique in-memory canaries. Inspect storage keys and values, outgoing requests, history, console, telemetry and worktree after create, edit and reopen. Report Boolean matches only.

`npx playwright test tests/acceptance/control-personal-data.spec.mjs -g 'L2-013.3'`

### L2-013.4

Given a second clean profile, when it opens the same plan route, then no private details appear and the learner can return to their own plan list.

Open P fragment in isolated profile Q. Check generic message and navigate to empty list.

`npx playwright test tests/acceptance/control-personal-data.spec.mjs -g 'L2-013.4'`

Write each named case first. Confirm red on the missing outcome, fix setup errors or investigate unexpected passes before coding, then make the smallest passing change. Rerun, refactor and record green results and regressions under the [execution contract](implementation-plan.md).

## Definition of done

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing and `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated and pushed to `main`

## Verification

Discarding a damaged record now invalidates its open private link without broadcasting the key or goal. See the [cross-tab regression](012-build-and-protect-a-personal-routine.md#cross-tab-recovery) for commands and baseline failures.

Run the two commands above against [control-personal-data.spec.mjs](../../tests/acceptance/control-personal-data.spec.mjs). Each runs at 390 × 844 touch and 1440 × 900 desktop in light and dark. Both use the candidate server, real IndexedDB and disposable Chromium contexts.

- **L2-013.3** — Four failures on the missing private link. Four passes after linking saved goals by opaque fragment. Denied creation and edit show a retry. The old record survives denial. The revised goal survives reload, opening the link, searching for Body scan and going Back. Boolean checks cover both in-memory markers, IndexedDB keys and exact record shape, web storage, cookies, requests, WebSocket sends, URLs, history, console, errors, beacons, analytics and worktree files outside Git internals and dependencies.
- **L2-013.4** — Four failures on the missing return link. Four passes after adding the generic alert and link. A fresh profile opens the owner’s route without the goal, key or exercise in the rendered document. Return opens its empty list. The owner can reopen the edited record.
- **Integration** — Initial runs isolated the missing edit action with a store fixture. After 015 and 017 landed, removed the fixture and repeated red on `318cca6` with the real editor and 010 search. Repeated all eight failures on `958a276` with 016 progress controls. The owner’s completed exercise stays checked across the denied edit, retry and return. Playwright failure snapshots initially included a synthetic heading. Cleared those local reports and verified the repeated failures used Boolean checks without marker text.
- **Design** — Confirmed Empty plans, Progress, Edit plan and Library on the Sento canvas. The error view derives from Progress. Reviewed the four linked mocks in both themes at 360, 390, 768, 1280 and 1440 pixels and followed the return link by keyboard. Mock coverage (148), design-system coverage (63 pages) and contrast (192 pairs) passed.
- **Workflow** — Used implementing-issues, implementing-incrementally, engineering-requirements, writing-html-mocks, extracting-design-systems and writing-software-design-documents. The native JavaScript candidate has no Angular, build, type-check or lint step. No browser exemptions. `npm test` passed 3 viewer cases. `npx playwright test` passed 236 cases after integrating 017. The 016 integration adds 24 progress checks.

**Pending evidence.** J13 remains at 0% of two days. Both dependencies have candidate evidence. 017 and 010 still await prerequisite sign-off through 013 and 009 respectively. Follow [004](004-record-authorship-before-admitting-a-lesson.md) for approved material and reviewer evidence. Repeat the commands on admitted exercises after those checks. Editorial and assistive technology reviews remain separate.

## Notes

Parent — [012 — Build and protect a personal routine](012-build-and-protect-a-personal-routine.md). J13 in [journeys](../journeys.md) — Keep personal work private. Block completion on missing prerequisite evidence or an unresolved acceptance failure.
