# 018 — Keep goals within the original browser profile

**Status:** Open · **Type:** Slice · **Journey:** J13 · **Effort:** 2 days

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

- [ ] 1. L1/L2 requirements added or updated
- [ ] 2. Journeys updated at start
- [ ] 3. Magic Patterns design confirmed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [ ] 6. Detailed design written
- [ ] 7. Acceptance tests written and failing, then passing and `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated and pushed to `main`

## Notes

Parent — [012 — Build and protect a personal routine](012-build-and-protect-a-personal-routine.md). J13 in [journeys](../journeys.md) — Keep personal work private. Block completion on missing prerequisite evidence or an unresolved acceptance failure.
