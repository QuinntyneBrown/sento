# 029 — Enforce the complete launch curriculum

**Status:** Open · **Type:** Slice · **Journey:** J03 · **Effort:** 1 day

## Goal

Explore emotions, triggers, empathy, self-regulation and reflection through five practical articles. Compare the rendered catalogue with the approved inventory.

## Dependencies

[026 — Preview and start two ordered learning plans](026-preview-and-start-two-ordered-learning-plans.md) · [008 — Block releases with incomplete rights](008-block-releases-with-incomplete-rights.md)

## Requirements

[L2-004 Curriculum and articles](../specs/L2.md#l2-004-curriculum-and-articles)

## Design

[Practice a skill](../detailed-designs/learning/practice-a-skill/README.md)

- HTML states — [library / default](../mocks/pages/library/default.html) · [guides / default](../mocks/pages/guides/default.html) · [publisher / default](../mocks/pages/publisher/default.html)
- Magic Patterns — [library / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=g2jPmEyc41eLXj3HJZGpzP) · [guides / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=oxhC8n5vVpcz5qQmsroW18) · [publisher / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=d4jSa9a2E6LeXEkWnz1rwC). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`
- Components — [card](../design-system/components/card.html) · [chip](../design-system/components/chip.html) · [text-field](../design-system/components/text-field.html) · [list](../design-system/components/list.html) · [table](../design-system/components/table.html) · [badge](../design-system/components/badge.html)
- Patterns — [navigation](../design-system/patterns/navigation.html) · [tables](../design-system/patterns/tables.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, DiscoveryPage, Card, GuidesPage, PublisherPage for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially removal of the second guide passes review. Restore the missing guide and repeat for every minimum, checking distinct IDs and originality.

### L2-004.1

Given the launch catalogue, when reviewed, then each of five areas has a distinct original article and exercise and at least two distinct original video lessons and two guided plans exist across the catalogue.

Review catalogue manifest against signed originality ledger. Remove each minimum in turn and expect a failed inventory check.

`npx playwright test tests/acceptance/practice-a-skill.spec.mjs -g 'L2-004.1'`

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

On 52a12b9 the 390 light L2-004.1 case left approval enabled with one guide removed. The criterion command above now passes at both sizes in both themes. Each signed synthetic variation removes a minimum, substitutes licensed material, duplicates IDs or overlaps topics. Recovery compares all twelve visible cards and both outlines with the restored inventory.

Run the practice, guided and release specs, then npm run readiness and npm test. Steps 3–5 need no new UI for the validator. Existing publisher, library and guide views still require independent review. Repeat with signed editorial and rights evidence and admitted media before closure.

## Notes

Parent — [022 — Learn by video and finish a guided plan](022-learn-by-video-and-finish-a-guided-plan.md). J03 in [journeys](../journeys.md) — Learn from everyday examples. Block completion on missing prerequisite evidence or an unresolved acceptance failure.
