# 042 — Verify contrast, touch targets and reduced motion

**Status:** Open · **Type:** Slice · **Journey:** J17 · **Effort:** 2 days

## Goal

Recognize status without color, tap controls and reduce motion. Review the rendered state matrix in both themes.

## Dependencies

[041 — Retain drafts across rotation and text enlargement](041-retain-drafts-across-rotation-and-text-enlargement.md)

## Requirements

[L2-019 Visual accessibility](../specs/L2.md#l2-019-visual-accessibility)

## Design

[Operate each view](../detailed-designs/access/operate-each-view/README.md)

- HTML states — [home / mobile](../mocks/pages/home/mobile.html) · [video / mobile](../mocks/pages/video/mobile.html) · [plan / success](../mocks/pages/plan/success.html) · [editor / invalid](../mocks/pages/editor/invalid.html)
- Magic Patterns — [home / mobile](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=fkjm3Ta8RVFMue96atCbPK) · [video / mobile](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=x4TRNkZAvQ8bfYghFmLzD4) · [plan / success](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=oPmiqiALJvuLFngtWr2UT4) · [editor / invalid](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=t4Uver2Dr8g43cezw5Mgiw). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`, `--color-danger-fg`, `--space-4`, `--color-success-fg`
- Components — [hero](../design-system/components/hero.html) · [top-bar](../design-system/components/top-bar.html) · [player](../design-system/components/player.html) · [slider](../design-system/components/slider.html) · [progress-bar](../design-system/components/progress-bar.html) · [checkbox](../design-system/components/checkbox.html) · [form-field](../design-system/components/form-field.html) · [textarea](../design-system/components/textarea.html)
- Patterns — [navigation](../design-system/patterns/navigation.html) · [content](../design-system/patterns/content.html) · [feedback](../design-system/patterns/feedback.html) · [forms](../design-system/patterns/forms.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, HomePage, LessonPage, PlayerPanel, PersonalPlanPage, PlanEditor, DiscoveryPage, Card, ExercisePage, OutlinePage, PlansPage, ConfirmDialog for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially completion relies on color. Recover from invalid input without color cues, use tap seeking under reduced motion and attach manual AA results.

### L2-019.1

Given every interactive state, when measured, then normal text contrast is at least 4.5 to 1, large text and required control boundaries at least 3 to 1 and color alone never indicates error or completion.

Measure computed foreground and composited backgrounds in both themes including hover, focus and errors. Review without color.

`npx playwright test tests/acceptance/operate-each-view.spec.mjs -g 'L2-019.1'`

### L2-019.2

Given a touch device, when operating both journeys, then standalone targets measure at least 24 by 24 CSS pixels and every drag action has a tap alternative.

Measure standalone bounding boxes on touch project and finish flows using taps including seek.

`npx playwright test tests/acceptance/operate-each-view.spec.mjs -g 'L2-019.2'`

### L2-019.3

Given reduced motion enabled, when navigating, then nonessential animation is suppressed and no media starts automatically.

Emulate reduced motion before navigation. Check animation list and paused player on entry.

`npx playwright test tests/acceptance/operate-each-view.spec.mjs -g 'L2-019.3'`

### L2-019.4

Given a release candidate, when automated scans and manual reviews of applicable A and AA criteria cover every view, then zero confirmed violations remain and the review records devices, criteria and results.

Run automated audit per state. Attach manual criterion matrix with device and disposition and repeat affected states after fixes.

`npx playwright test tests/acceptance/operate-each-view.spec.mjs -g 'L2-019.4'`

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

Parent — [034 — Operate and review the release safely](034-operate-and-review-the-release-safely.md). J17 in [journeys](../journeys.md) — Use visual and touch controls. Block completion on missing prerequisite evidence or an unresolved acceptance failure.
