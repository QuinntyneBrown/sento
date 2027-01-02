# 042 — Verify contrast, touch targets and reduced motion

**Status:** Open · **Type:** Slice · **Journey:** J16 · **Effort:** 2 days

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
- [x] 7. Acceptance tests written and failing, then passing and `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated and pushed to `main`

## Notes

Parent — [034 — Operate and review the release safely](034-operate-and-review-the-release-safely.md). J16 in [journeys](../journeys.md) — Use visual and touch controls. Block completion on missing prerequisite evidence or an unresolved acceptance failure.

## Verification

Run the mapped tests after `npm ci`, followed by `npm run readiness` and `npm test`. The baseline exposed dark placeholders at 2.87 to 1, masthead and recovery focus outlines below 3 to 1, and visible labels missing from accessible names on home cards and captions. A first correction left 22px link boxes inside the enlarged card targets. The links now reserve the full minimum height. The original motion tokens, explicit playback, textual completion and tap seeking already worked. The player now provides a taller seek area.

The candidate suite exercises both plans, measures rendered target boxes and contrast, samples hover and focus, and uses axe-core A and AA rules on the states in `tests/acceptance/access-views.mjs`. Each scan attaches unresolved automated checks as `manual-review`. Browser coverage uses synthetic content in Chromium at 390 × 844 with touch emulation and 1440 × 900, both light and dark. The manifest sweep covers mock layout separately.

## Hover, focus and press

The resting views were compared with the mocks long before their controls were. Each
control was hovered, focused from the keyboard and pressed beside its mock. These
differed and now match:

| Control | Before | Now |
|---|---|---|
| Links drawn as buttons | No change when pressed | The mocks' 3px inset ring |
| Guided plan cards | Ring around the words View outline, and a block behind them when pressed | Ring around the whole card, which is what opens |
| Seek slider | Ring around the 44px hit area | Ring around the 24px slot. The hit area is still 44px |
| Library cards | Title underlined on hover and focus | Only the mocks' edge or ring |
| Hover sample in the local design reference | Lost its color under a pointer | Keeps it |
| Seek slider while dragged | Landed on tenths of a second | Moves in whole seconds |
| Return to my plans, after an open plan is deleted | The button's ring when pressed | None. The [mock](../mocks/pages/plan/error.html) draws a plain link there |

`L2-019.1 pressed links` in
[the browser spec](../../tests/acceptance/operate-each-view.spec.mjs) covers the first
four rows and the dragged slider. `L2-014.2 Private links forget` in
[the plan spec](../../tests/acceptance/control-personal-data.spec.mjs) covers the last.
At 200% text its label wraps from the left, as in the mock. Other wrapped links stay centred.
Return to my plans at an address that never held a plan keeps its ring, because
[that mock](../mocks/pages/plans/error.html) draws a button.

Every view was then compared at each breakpoint width from 320 to 1440px in both themes.
These differences remain:

- The mocks draw the unfinished steps of an [outline](../mocks/pages/outline/default.html)
  as buttons, so they respond to a pointer and take focus. The app draws them as text,
  because a step can't open before its turn. It is item 9 in
  [001](001-html-mocks.md#differences-that-need-the-owner).
- Near the [mobile article](../mocks/pages/article/mobile.html) credit and the
  [restored video](../mocks/pages/video/restored.html) caption, items 5 and 6 in 001 move
  the page by part of a pixel. That changes the smoothing of some rings and edges.
- At 320px, pressing the seek slider on a playing or paused video moves the controls up one
  line. The caption follows the new time and is shorter there. The mocks can't change theirs.
  At 390px the same press on a finished video moves them, once the caption has changed.
- Some controls have no pair in the mocks. Refresh in the library and in service health, and
  the service health note, look the same at rest but respond when used. While a video loads,
  its player controls are hidden from view but can still be reached.

The same controls were compared at 390 and 1440px with text at 200%, and again on a screen
with two device pixels per CSS pixel. Only the causes above and the items in 001 remain.
With enlarged text the app's header tightens once the page scrolls, where the mocks keep it
full, so it covers less of a tall card. [047](047-keep-the-header-visible.md#navigation-appearance)
explains why.

## Independent review still required

Record the exact revision, device, OS, browser, assistive technology and version, theme, state, criterion, result and reviewer for each row. Include evidence for any not-applicable decisions and rerun affected states after fixes. Keep release held through 040 and 041, content approval, device checks and the complete WCAG 2.2 A and AA review.

| Criteria | Required evidence | Disposition |
|---|---|---|
| 1.1, 1.2 and 1.3 | Verify alternatives, caption timing, descriptions, landmarks and reading order with approved media and a screen reader. | Pending |
| 1.4 | Compare designs and screenshots, inspect color-independent status, contrast, text spacing, reflow and zoom with real display settings. | Pending |
| 2.1 through 2.4 | Walk both plans, every dialog and retry by keyboard. Check timing, motion, focus visibility and exit order. | Pending |
| 2.5 | Operate the player, forms and plans on physical touch screens and with voice input. | Pending |
| 3.1 through 3.3 and 4.1 | Check language, predictability, validation, accessible state and single spoken updates for saves, counts and progress. | Pending |
| All applicable A and AA criteria | Reconcile the scan attachments, manual findings and any other applicable criteria against the approved build. | Pending |
