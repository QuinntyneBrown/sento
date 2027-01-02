# 005 — Read an example and open its exercise

**Status:** Blocked · **Type:** Slice · **Journey:** J03 · **Effort:** 2 days

## Goal

Explore emotions, triggers, empathy, self-regulation and reflection through five practical articles. Serve the first original body-cue pair by stable ID in the accessible shell.

## Dependencies

[004 — Record authorship before admitting a lesson](004-record-authorship-before-admitting-a-lesson.md)

## Requirements

[L2-004 Curriculum and articles](../specs/L2.md#l2-004-curriculum-and-articles)

## Design

[Practice a skill](../detailed-designs/learning/practice-a-skill/README.md)

- HTML states — [article / default](../mocks/pages/article/default.html) · [exercise / default](../mocks/pages/exercise/default.html)
- Magic Patterns — [article / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=smFhTJTozQatXLprH7jMXq) · [exercise / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=uv8wALmaQNjkHLxzyaDZF4). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`
- Components — [breadcrumb](../design-system/components/breadcrumb.html) · [link](../design-system/components/link.html) · [list](../design-system/components/list.html) · [button](../design-system/components/button.html)
- Patterns — [content](../design-system/patterns/content.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, LessonPage, ExercisePage for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** The direct URL initially lacks the practice link. Reject a mismatched exercise ID without mixing releases, then restore it and follow the named link.

### L2-004.3

Given any article, when opened directly, then its title, learning objective, worked everyday example, practice instructions and a working link to a related exercise appear in reading order.

LessonPage via each direct URL. Check section order and follow the named activity.

`npx playwright test tests/acceptance/practice-a-skill.spec.mjs -g 'L2-004.3'`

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

The L2-004.3 command above ran against a loopback candidate. The baseline served the existing article mock at `/lesson/body-cues`. The title matched, but Playwright found no **Try Body scan** link or recovery alert. The reader now passes all 16 cases across 390 × 844 touch and 1440 × 900 desktop in light and dark. The tests check visible reading order, the named exercise and its steps, mismatched IDs, mismatched releases and a release switch between pages. Retry restores real responses. No browser exemption applies.

Confirmed the linked Article and Exercise frames and Mobile article in the Sento project. The mock and design-system checkers found no errors or warnings. All 192 contrast pairs passed. The candidate article, exercise and unavailable view fit without horizontal scrolling at the ten L2-017 widths plus 390 in both themes. Manual assistive technology and editorial review remain separate.

After integrating 004 at `847ed88`, `npm test` passed 3 viewer tests and `npx playwright test` passed 46 tests. Static files run directly without a build. The [candidate](../../tests/candidate/) contains the mock pair only. Running `npm run release:check` on its content with a temporary signed test ledger rejected a missing author for body-cues and passed after restoration. This test confers no publishing rights.

The 006 integration at `9c93025` first failed on the missing **Finish without writing** button after following the link. Both routes now share the exercise template, renderer and recovery controls. After incorporating 007 at `80cb740`, `npx playwright test tests/acceptance` passed all 30 cases with the shared AppShell, RecoveryPanel, LessonPage and ExercisePage. The licensed illustration remains in the separate 007 preview.

The implementation used implementing-issues, implementing-incrementally, engineering-requirements, writing-html-mocks, extracting-design-systems and writing-software-design-documents. Angular skills do not apply to this native browser shell.

**Blocked on 004.** Obtain the approved body cue pair, manifest, reviewer-signed ledger, detached signature and trusted public key. Run the [inventory check](../detailed-designs/publication/release-material/README.md) on those files, then repeat the browser suite with the admitted pair before closing 005. Issue 011 adds the other four articles.

## Notes

Parent — [003 — Publish a first lesson and practice it](003-publish-a-first-lesson-and-practice-it.md). J03 in [journeys](../journeys.md) — Learn from everyday examples. Block completion on missing prerequisite evidence or an unresolved acceptance failure.

## Local integration after 6f21adf

The local reader now includes the example caption and a return path from Media credits. Repeat with admitted content.

See [review instructions](../../README.md#prepare-the-first-pair-for-review).
Run `npx playwright test tests/acceptance/release-material.spec.mjs tests/acceptance/practice-a-skill.spec.mjs`, then `npm run readiness` and `npm test`. This entry supersedes earlier integration notes for development only.
