# 006 — Practice privately without writing an answer

**Status:** Blocked · **Type:** Slice · **Journey:** J03 · **Effort:** 1 day

## Goal

Follow an exercise independently, reflect privately or add it to a plan. Finish Body scan from a direct URL.

## Dependencies

[005 — Read an example and open its exercise](005-read-an-example-and-open-its-exercise.md)

## Requirements

[L2-005 Practical exercises](../specs/L2.md#l2-005-practical-exercises) · [L2-013 Private reflection and storage](../specs/L2.md#l2-013-private-reflection-and-storage)

## Design

[Practice a skill](../detailed-designs/learning/practice-a-skill/README.md) · [Control personal data](../detailed-designs/privacy/control-personal-data/README.md)

- HTML states — [exercise / default](../mocks/pages/exercise/default.html) · [exercise / success](../mocks/pages/exercise/success.html)
- Magic Patterns — [exercise / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=uv8wALmaQNjkHLxzyaDZF4) · [exercise / success](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=iVCogiAMtXEYSR5u3fzerc). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`
- Components — [list](../design-system/components/list.html) · [button](../design-system/components/button.html)
- Patterns — [content](../design-system/patterns/content.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, ExercisePage for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially there is no finish condition. Reject an incomplete exercise with missing actions, restore the resource and continue without an answer.

### L2-005.1

Given an exercise, when opened, then it states a skill, purpose, duration in minutes, ordered actions, observable finish condition and optional reflection prompt.

ExercisePage outside a guide. Compare numbered steps and finish line with authored fixture.

`npx playwright test tests/acceptance/practice-a-skill.spec.mjs -g 'L2-005.1'`

### L2-013.1

Given a reflection prompt, when inspected, then it invites private thought and provides no answer field, recording or upload control.

Inspect each prompt including video follow-up. Check no editable answer, capture or file input.

`npx playwright test tests/acceptance/control-personal-data.spec.mjs -g 'L2-013.1'`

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

Run the two commands above from the repository root. To inspect the isolated candidate with Node 24, run `node tests/acceptance/practice-server.mjs` and open the printed URL. The fixture supplies the Body scan text from the default mock, plus a video end link. The page uses the shared Sento tokens and components. No Angular shell or build script exists at `847ed88`.

| Criterion | Before implementation at the title-only 005 handoff fixture | After implementation |
| --- | --- | --- |
| L2-005.1 | All four cases reached Body scan but lacked “Finish when you can name one possible feeling.” | 4 passed. Numbered actions match the authored list. Removing actions hides Finish and focuses Try again. Restoring the response returns focus to Body scan and allows completion. |
| L2-013.1 | All four cases lacked “Keep the answer in your thoughts. Nothing is recorded.” | 4 passed. Direct practice, video follow-up link and retry show the private invitation without editable, recording or upload controls. |

Both Playwright specs ran at 390 × 844 touch and 1440 × 900 desktop in light and dark themes. Keyboard completion also passed at both widths. Regression checks passed with `npm test` (3), `npx playwright test` (38 including nine acceptance cases), mock coverage (148 states), design-system coverage (63 pages) and contrast (192 pairs). No browser exemptions.

**Integration pending.** Issue 005 has no verified shell or authored pair on this revision. Issue 004 still needs a signed inventory. Keep J03 at 0% until the first of its two days is integrated. Reuse the 005 shell, recovery and page objects, resolve the approved exercise ID and rerun both commands against the linked lesson. Repeat the follow-up with real playback when 024 lands. Plan selection belongs to 014. No release or editorial approval is implied.

## Notes

Parent — [003 — Publish a first lesson and practice it](003-publish-a-first-lesson-and-practice-it.md). J03 in [journeys](../journeys.md) — Practice an emotional skill. Block completion on missing prerequisite evidence or an unresolved acceptance failure.

## Local integration after 6f21adf

The 005 shell now opens Body scan after credit review. Private completion passes on candidate data. Approval remains pending.

See [review instructions](../../README.md#prepare-the-first-pair-for-review).
Run `npx playwright test tests/acceptance/release-material.spec.mjs tests/acceptance/practice-a-skill.spec.mjs`, then `npm run readiness` and `npm test`. This entry supersedes earlier integration notes for development only.

## Practice layout parity

The practice page follows its [HTML mock](../mocks/pages/exercise/default.html).
The skill shares a row with the back link, the finish action carries its arrow,
and Explore more stays beside Add to plan before and after finishing. The
finished status names the next choice. Headings and results that receive focus
for context no longer draw an operable focus ring. Controls keep theirs.

At 390, 768 and 1440 px in both themes, native full-page comparisons for the
five practice pages went from about 193,000 differing pixels at 1440 px to
zero. The L2-005.1 layout regression covers the row, icon, actions and focus.
