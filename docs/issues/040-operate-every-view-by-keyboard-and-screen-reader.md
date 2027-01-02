# 040 — Operate every view by keyboard and screen reader

**Status:** Open · **Type:** Slice · **Journey:** J14 · **Effort:** 3 days

## Goal

Complete both plans using keyboard controls, screen readers and announced updates. Walk both journeys and all overlays with a real screen reader.

## Dependencies

[031 — Clear all Sento work without affecting other data](031-clear-all-sento-work-without-affecting-other-data.md) · [032 — Restore playback and text tracks independently](032-restore-playback-and-text-tracks-independently.md) · [033 — Recover search and escape a missing lesson](033-recover-search-and-escape-a-missing-lesson.md) · [037 — Alert on sustained outages and record recovery](037-alert-on-sustained-outages-and-record-recovery.md) · [021 — Quarantine and discard only a damaged record](021-quarantine-and-discard-only-a-damaged-record.md)

## Requirements

[L2-018 Keyboard and assistive technology](../specs/L2.md#l2-018-keyboard-and-assistive-technology)

## Design

[Operate each view](../detailed-designs/access/operate-each-view/README.md)

- HTML states — [library / focus](../mocks/pages/library/focus.html) · [video / default](../mocks/pages/video/default.html) · [delete / default](../mocks/dialogs/delete/default.html) · [editor / invalid](../mocks/pages/editor/invalid.html) · [progress / success](../mocks/notifications/progress/success.html) · [health / default](../mocks/pages/health/default.html)
- Magic Patterns — [library / focus](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=drMJXfB7hcm9c7niuP2eFF) · [video / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=bzHpxCdDRPnNvvr9ZhzkCn) · [delete / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=nopMXktGVeProDxsqsJuLg) · [editor / invalid](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=t4Uver2Dr8g43cezw5Mgiw) · [progress / success](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=nPyoUFLu9LYGhgYgUR7vLn) · [health / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=r1qWofBnjxxj1AtzsHvxPy). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`, `--color-danger-fg`, `--space-4`, `--color-success-fg`
- Components — [card](../design-system/components/card.html) · [chip](../design-system/components/chip.html) · [text-field](../design-system/components/text-field.html) · [player](../design-system/components/player.html) · [slider](../design-system/components/slider.html) · [dialog](../design-system/components/dialog.html) · [button](../design-system/components/button.html) · [form-field](../design-system/components/form-field.html) · [textarea](../design-system/components/textarea.html) · [checkbox](../design-system/components/checkbox.html) · [toast](../design-system/components/toast.html) · [table](../design-system/components/table.html) · [alert](../design-system/components/alert.html)
- Patterns — [navigation](../design-system/patterns/navigation.html) · [content](../design-system/patterns/content.html) · [dialogs](../design-system/patterns/dialogs.html) · [forms](../design-system/patterns/forms.html) · [notifications](../design-system/patterns/notifications.html) · [tables](../design-system/patterns/tables.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, DiscoveryPage, Card, LessonPage, PlayerPanel, ConfirmDialog, PlanEditor, StatusNotice, HealthPage, HomePage, ExercisePage, OutlinePage, PlansPage, PersonalPlanPage for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially Escape strands focus. Cancel, reopen and confirm by keyboard, then compare speech logs for single announcements.

### L2-018.1

Given keyboard-only input, when traversing both journeys including media controls, then focus is visible and unobscured in reading order, every control operates without a pointer and no focus trap prevents exit.

Run both flows by Tab, Shift+Tab, Enter, Space and arrows. Review focus screenshots and exit player controls.

`npx playwright test tests/acceptance/operate-each-view.spec.mjs -g 'L2-018.1'`

### L2-018.2

Given a modal, when opened and dismissed with Escape, then focus moves inside, stays inside while open and returns to its trigger on dismissal.

Open deletion modal by keyboard. Cycle both directions, Escape and inspect trigger focus.

`npx playwright test tests/acceptance/operate-each-view.spec.mjs -g 'L2-018.2'`

### L2-018.3

Given a screen reader, when navigating each view, then headings and landmarks identify sections, controls expose name, role and state, meaningful images have equivalent text and decorative images are ignored.

Review accessibility tree and screen reader output on each state with meaningful and decorative images.

`npx playwright test tests/acceptance/operate-each-view.spec.mjs -g 'L2-018.3'`

### L2-018.4

Given a changed result count, validation error, save outcome or progress update, when it appears, then assistive technology announces the change once without requiring manual discovery.

Record speech for count, invalid save, corrected save and check. Compare one utterance per event.

`npx playwright test tests/acceptance/operate-each-view.spec.mjs -g 'L2-018.4'`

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

Parent — [034 — Operate and review the release safely](034-operate-and-review-the-release-safely.md). J14 in [journeys](../journeys.md) — Navigate with assistive technology. Block completion on missing prerequisite evidence or an unresolved acceptance failure.

## Verification

The mapped cases initially found reverse tab order after expansion, Tab leaving the dialog, missing primary navigation and a second live region for validation. Escape already restored the trigger. The four Chromium configurations now exercise both plan paths, including playback, modal boundaries, accessible names and single mutations for search and guided progress. Health uses manual refresh so reading is uninterrupted while probes continue.

Run the commands above, then `npm run readiness` and `npm test`. The linked requirements, design, mocks and tokens are existing inputs. Keep sign-off open for prerequisite approvals, design comparison, focus visibility and actual speech logs on both devices. Check every dialog, retry and validation state with a screen reader, including single utterances for corrected saves and progress. DOM evidence cannot establish speech output.
