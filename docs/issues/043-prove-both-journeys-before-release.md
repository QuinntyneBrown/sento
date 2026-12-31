# 043 — Prove both journeys before release

**Status:** Open · **Type:** Epic · **Journey:** n/a · **Effort:** 7 days

## Goal

Reviewers can reproduce learning and planning outcomes and identify any missing evidence.

## Dependencies

[015 — Add a lesson exercise to a saved plan](015-add-a-lesson-exercise-to-a-saved-plan.md) · [029 — Enforce the complete launch curriculum](029-enforce-the-complete-launch-curriculum.md) · [036 — Render untrusted text safely and reject unsafe builds](036-render-untrusted-text-safely-and-reject-unsafe-builds.md) · [039 — Sustain concurrent public reads](039-sustain-concurrent-public-reads.md) · [047 — Keep the header visible](047-keep-the-header-visible.md) · [042 — Verify contrast, touch targets and reduced motion](042-verify-contrast-touch-targets-and-reduced-motion.md)

## Requirements

[L2-024 Journey regression tests](../specs/L2.md#l2-024-journey-regression-tests) · [L2-025 Acceptance evidence](../specs/L2.md#l2-025-acceptance-evidence)

## Design

[Verify journeys](../detailed-designs/verification/verify-journeys/README.md)


- HTML states — [video / restored](../mocks/pages/video/restored.html) · [outline / success](../mocks/pages/outline/success.html) · [editor / error](../mocks/pages/editor/error.html) · [plan / success](../mocks/pages/plan/success.html)
- Magic Patterns — [video / restored](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=ovsrykw54tKtGMtSW4E4rE) · [outline / success](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=pmXHZVWsGCg621XGoJWokC) · [editor / error](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=fHGDLetEmVESeezsMArYgJ) · [plan / success](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=oPmiqiALJvuLFngtWr2UT4). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`, `--color-danger-fg`, `--space-4`, `--color-success-fg`
- Components — [player](../design-system/components/player.html) · [slider](../design-system/components/slider.html) · [stepper](../design-system/components/stepper.html) · [progress-bar](../design-system/components/progress-bar.html) · [form-field](../design-system/components/form-field.html) · [textarea](../design-system/components/textarea.html) · [checkbox](../design-system/components/checkbox.html)
- Patterns — [content](../design-system/patterns/content.html) · [navigation](../design-system/patterns/navigation.html) · [forms](../design-system/patterns/forms.html) · [feedback](../design-system/patterns/feedback.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, LessonPage, PlayerPanel, OutlinePage, PlanEditor, PersonalPlanPage for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests

Run both journeys on fresh profiles. Initially the report accepts a missing device result. Restore the rerun after media and write recovery and require complete criterion evidence. Use the child test commands below as the ATDD suite.

## Slices

- [ ] [044 — Complete guided learning across a media outage](044-complete-guided-learning-across-a-media-outage.md) — L2-024.1, L2-024.3 verified on candidate, awaiting 029 and 042 reviews
- [ ] [045 — Complete a personal plan through a failed edit](045-complete-a-personal-plan-through-a-failed-edit.md) — L2-024.2 verified on candidate, awaiting 015 and 042 reviews
- [ ] [046 — Reject incomplete release evidence](046-reject-incomplete-release-evidence.md) — L2-025.1, L2-025.2, L2-025.3, L2-025.4 — candidate audit implemented, signed evidence pending
- [x] [049 — Deploy the latest build locally](049-deploy-locally.md) — L2-024.4
- [x] [050 — Remove the local preview notice](050-remove-preview-notice.md) — L2-024.5

## Notes

Effort is the sum of the children. Use their criterion tests and [execution contract](implementation-plan.md) for acceptance. Start with the missing outcome in 044. Require green success, failure and recovery cases across all children before closing. External prerequisites apply to the children that link them.
