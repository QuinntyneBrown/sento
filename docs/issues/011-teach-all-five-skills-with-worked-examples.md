# 011 — Teach all five skills with worked examples

**Status:** Blocked · **Type:** Slice · **Journey:** J03 · **Effort:** 1 day

## Goal

Explore emotions, triggers, empathy, self-regulation and reflection through five practical articles. Extend the first pair with four original article and exercise pairs.

## Dependencies

[006 — Practice privately without writing an answer](006-practice-privately-without-writing-an-answer.md)

## Requirements

[L2-004 Curriculum and articles](../specs/L2.md#l2-004-curriculum-and-articles)

## Design

[Practice a skill](../detailed-designs/learning/practice-a-skill/README.md)

- HTML states — [article / patterns](../mocks/pages/article/patterns.html) · [article / empathy](../mocks/pages/article/empathy.html) · [article / pause](../mocks/pages/article/pause.html) · [article / reflection](../mocks/pages/article/reflection.html) · [exercise / patterns](../mocks/pages/exercise/patterns.html)
- Magic Patterns — [article / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=smFhTJTozQatXLprH7jMXq) · [exercise / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=uv8wALmaQNjkHLxzyaDZF4). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`
- Components — [breadcrumb](../design-system/components/breadcrumb.html) · [link](../design-system/components/link.html) · [list](../design-system/components/list.html) · [button](../design-system/components/button.html)
- Patterns — [content](../design-system/patterns/content.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, LessonPage, ExercisePage for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially the trigger example lacks a second event. Reject that draft, add the comparison and rerun the reading and exercise checks for all five pairs.

### L2-004.2

Given the five articles, when reviewed against their topics, then one pairs body cues with emotion names, one compares triggers across two events, one explores another perspective, one demonstrates pausing before responding and one uses a reflection prompt.

Review dated article excerpts against the five-part rubric. Reject an example missing the second event.

`npx playwright test tests/acceptance/practice-a-skill.spec.mjs -g 'L2-004.2'`

Write each named case first. Confirm red on the missing outcome, fix setup errors or investigate unexpected passes before coding, then make the smallest passing change. Rerun, refactor and record green results and regressions under the [execution contract](implementation-plan.md).

## Definition of done

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Existing content pattern, list, button and tokens verified. No visual changes.
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing and `npm test` green
- [ ] 8. Requirement statuses, journeys and this issue's status updated and pushed to `main`

## Verification

### Candidate review on 2026-12-31

Run `node tools/candidate.mjs` and open the paths below on the printed origin. Each example leads to a distinct three-minute exercise. These excerpts document the L1-002 and L2-004.2 content check.

| Article path | Worked example and review | Exercise |
| --- | --- | --- |
| `/lesson/body-cues` | “Your shoulders lift” leads to two possible names, fear and excitement. | Body scan |
| `/lesson/patterns` | “A call during lunch” and “a question mid-sentence” both precede tension. A sudden switch of attention could explain the connection. | Compare two moments |
| `/lesson/empathy` | A friend's brief “fine” sounds distant. They “might be hurrying for the bus.” Asking about their day leaves room for their account. | Switch seats |
| `/lesson/pause-before-replying` | “Take a breath” interrupts an accusation before sending. “Could we talk after lunch?” gives a concrete replacement. | Take one breath |
| `/lesson/reflection` | “What helped?” invites a look back at a walk before a difficult call and a choice about what to repeat. | One small discovery |

The [Playwright spec](../../tests/acceptance/practice-a-skill.spec.mjs) above first found 16 unavailable lessons on `5594b8f`. The existing pair passed four times. After integrating 008 and 009, all four trigger cases rejected “A call during lunch left you tense.” The missing excerpt was “a question mid-sentence”. The other 16 passed. Restoring the second event and comparison gave 20 passes. The review checks the rendered text. A single event fails the rubric at review time.

The spec checks reading order, topic results, named links, private completion and retry after removing the exercise actions once. It runs against the shared 005 and 006 reader on touch and keyboard in both themes. The discovery fixture keeps its original pair and synthetic media separate from the five-pair catalogue. No browser exemption applies.

The linked Sento Article and Exercise frames cover the shared layout. The four derived variants use the existing content pattern. All 100 mock layouts fit at 360, 390, 768, 1280 and 1440 pixels in both themes. The skill checks passed for 148 mocks, 63 design pages and 192 contrast pairs.

### Provenance and release boundary

The four pairs use Sento's own [article](../mocks/pages/article/) and [exercise](../mocks/pages/exercise/) text from the matching patterns, empathy, pause and reflection states. Git records Quinntyne Brown on `af71645` and `8151f6a`. The repository [MIT notice](../../LICENSE) covers the project files. Neither Git metadata nor this review establishes editorial approval. An isolated `npm run release:check` with `--release` and temporary synthetic evidence rejected a missing patterns author and accepted all ten files after correction.

**Blocked through 006, 005 and 004.** Obtain the approved content, manifest, signed ledger, detached signature, independently trusted reviewer key and restricted proof directory. Reconcile the ten files with the reviewer, run the [strict gate](../detailed-designs/publication/release-material/README.md) in isolation and rerun the browser checks against the approved set. Keep the epic item open pending this evidence.

The implementation used implementing-issues, implementing-incrementally, engineering-requirements, writing-html-mocks, extracting-design-systems and writing-software-design-documents. The static reader has no Angular project or build script. Regression checks passed with `npm test` (3) and `npx playwright test` (96) before the new discovery links. After integrating the discovery links at `dfd5735`, all 20 L2-004.2 cases passed again, including opening each article from its topic card. The pre-push gate repeats both regression commands.

## Notes

Parent — [003 — Publish a first lesson and practice it](003-publish-a-first-lesson-and-practice-it.md). J03 in [journeys](../journeys.md) — Learn from everyday examples. Block completion on missing prerequisite evidence or an unresolved acceptance failure.

## Integrated development check after edf77a3

On 390 light, Back to explore after exercise retry and completion showed “Find a lesson” instead of “Name emotions”. The same return now focuses the originating article after retry and private completion on all five pairs. The existing worked examples and named exercises were retained.

The new return checks passed on 390 touch and 1440 desktop in both themes.
Run `npx playwright test tests/acceptance/find-material.spec.mjs tests/acceptance/practice-a-skill.spec.mjs`,
then `npm run readiness` and `npm test`. The [local walkthrough](../../README.md#local-development)
uses synthetic data. Repeat with admitted material and independent accessibility and device reviews before sign-off.
