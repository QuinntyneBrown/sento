# 007 — Show credits where permission requires them

**Status:** Open · **Type:** Slice · **Journey:** J23 · **Effort:** 1 day

## Goal

Check authorship, permissions and credits, then correct blocked assets before publishing. Inspect a licensed illustration alongside the first lesson.

## Dependencies

[005 — Read an example and open its exercise](005-read-an-example-and-open-its-exercise.md)

## Requirements

[L2-016 Rights and provenance](../specs/L2.md#l2-016-rights-and-provenance)

## Design

[Release material](../detailed-designs/publication/release-material/README.md)

- HTML states — [credits / default](../mocks/pages/credits/default.html) · [article / default](../mocks/pages/article/default.html)
- Magic Patterns — [credits / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=k9S1aZFSEG6FAux4JNLaZ1) · [article / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=smFhTJTozQatXLprH7jMXq). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`
- Components — [description-list](../design-system/components/description-list.html) · [breadcrumb](../design-system/components/breadcrumb.html) · [link](../design-system/components/link.html)
- Patterns — [content](../design-system/patterns/content.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, CreditsPage, LessonPage for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially its required credit is missing. Block an adaptation outside the grant, substitute a permitted asset and verify the credit in context.

### L2-016.2

Given licensed material, when reviewed, then documented permissions cover distribution and any adaptations and required attribution is visible at the specified location.

Review transformed licensed image against grant. Inspect credit in rendered lesson and reject an unauthorized edit.

`npx playwright test tests/acceptance/release-material.spec.mjs -g 'L2-016.2'`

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

## Notes

Parent — [003 — Publish a first lesson and practice it](003-publish-a-first-lesson-and-practice-it.md). J23 in [journeys](../journeys.md) — Publish approved lessons. Block completion on missing prerequisite evidence or an unresolved acceptance failure.

## Isolated review evidence

L2-016.2 is partial. At `2f303b1`, 004 and 005 are open and the first signed lesson is absent. The [article source](https://github.com/QuinntyneBrown/sento/blob/af7164508261c7ea807e9e68867792d02e1d9ff8/docs/mocks/pages/article/default.html) records Quinntyne Brown as the introducing commit author. The [repository notice](../../LICENSE) covers modification and distribution. The isolated approval narrows the example to a web resize with a figure caption. These test conditions are separate from the MIT terms. They cannot authorize a release.

The article and media credits IDs above match the Sento manifest and design index. Both use the existing content pattern and semantic tokens. The publisher keeps the blocked asset out of the learner view. The [review function](../../tools/publication/illustration.mjs) checks the candidate against an independently pinned digest and emits the figure and notice together.

The command above ran [the browser spec](../../tests/acceptance/release-material.spec.mjs) on loopback. All four cases first decoded the 220px image and failed at the missing visible figure caption. All four then passed at 390 × 844 touch and 1440 × 900 in both themes. The cases inspect the caption, license and return link, reject a crop, relabeled bytes and print distribution, then verify the approved replacement after each rejection. No browser exemption applies.

After integrating 004 at `847ed88`, the same command exposed a signed but unauthorized crop accepted with exit 0. The corrected gate returned 1 with LAND-01 for the crop, falsely labeled resize, wrong channel and wrong credit. It admitted the approved replacement. All five cases passed. This fifth test calls the release command directly because a browser cannot inspect restricted signature validation. The temporary signing key provides no editorial approval.

**Integration pending.** Obtain the approved inventory and trusted reviewer key described in 004. Use the reviewed rendition, 005 lesson route and shared page objects in place of the isolated host. Repeat the criterion, `npm test` and `npx playwright test` on that revision. Attach signed attribution and accessibility review before release. Leave the epic item open until integrated.

## Local integration after 6f21adf

The loopback root initially returned 404. The linked L2-016.2 cases now pass at 390 and 1440 in both themes, including return to the article and private completion. The isolated host remains for rendition faults. Actual permission and signed review remain outstanding.

See [review instructions](../../README.md#prepare-the-first-pair-for-review).
Run `npx playwright test tests/acceptance/release-material.spec.mjs tests/acceptance/practice-a-skill.spec.mjs`, then `npm run readiness` and `npm test`. This entry supersedes earlier integration notes for development only.


## Secure preview rendering

The approved illustration now loads from the candidate preview origin. The secure preview policy previously blocked the embedded image, leaving the figure caption around an undecoded image.

The L2-016.2 regression checks the decoded width, exact approved bytes, credits and preview notice in both themes and viewport sizes. It also confirms that the illustration route is absent outside preview and that the secure preview keeps its existing origin policy.

## Credits page navigation

The local article and pause-video credits now share the learner shell, with
a skip link, the Explore section highlighted, and the Lesson details label
from the credits mock. The video return uses the primary action and points
to the same pinned lesson. The disclosure still appears in the credits.
L2-024.5 verifies the secure preview on both journey widths and themes.

The secure-preview check first failed in all four width and theme combinations
at the missing Lesson details label. After the change, all eight checks passed
across the secure preview and the credits-to-practice journey.

The article credits put the complete license text in the keyboard-operable
disclosure shown in the credits design. Attribution and permission remain
visible on entry. The license disclosure check failed at the missing control
in all four cases before the repair. All twelve targeted checks passed with
the secure entry, license disclosure and credits-to-practice path together.

## Credits page parity

Media credits shows the illustration permission and the video credit from the
[approved page](../mocks/pages/credits/default.html?chrome=0). A credit opened
from a video names that video. It keeps Local example data · Not approved for
release beside Back to lesson. L2-016.2 checks both panels and the disclosure.
L2-024.5 asks local credits to omit that line, so
[001](001-html-mocks.md#differences-that-need-the-owner) asks the owner to choose.

Chromium smooths an SVG file apart from artwork in the page, which changed 2,272
to 4,857 edge pixels against the [article mock](../mocks/pages/article/default.html).
The article now draws the same MIT artwork over the credited file. The file
keeps its alternative text, signed digest and caption. L2-016.2 checks that the
two line up.
