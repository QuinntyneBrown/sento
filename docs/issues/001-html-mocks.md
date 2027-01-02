# 001 — Review every Sento interface from disk

**Status:** Completed · **Type:** Slice · **Journey:** n/a · **Effort:** 1 day

## Goal

Give reviewers a navigable, offline version of the learner, publisher and service screens with keyboard access, failure and recovery examples, and both themes.

## Dependencies

[Design inventory](../designs.md) and [project brief](../project-brief.md).

## Requirements

The [matrix](../mocks/README.md) maps the visible portions of [L2](../specs/L2.md) to individual files. Every linked frame must be accounted for. The keyboard paths must reach the named lesson, recover search and media, validate a draft, announce outcomes and return focus after dismissal.

## Design

[Journey specifications](../detailed-designs/README.md) and [review record](../mocks/review.md).

## Definition of done

- [x] 1. Existing [L1](../specs/L1.md) and L2 reviewed. No product scope change.
- [x] 2. [Journeys](../journeys.md) reviewed. Production completion percentages stay unchanged.
- [x] 3. Magic Patterns source and frame IDs reconciled.
- [x] 4. HTML states, responsive review, gallery and matrix complete.
- [x] 5. Shared tokens consumed. Production design-system extraction is a separate handoff.
- [x] 6. Existing detailed designs used. No new application architecture.
- [x] 7. Acceptance failures reproduced and corrected. Run the mock suite and npm test before publication.
- [x] 8. Mock slice complete for main. Application requirement statuses remain open.

## Notes

The checkout has no separate definition-of-done document. This checklist follows the issue template. Angular implementation, deployment and application acceptance are outside this static review.

## Differences that need the owner

Write the choice and date in the last column. Nothing is decided yet. The tables below
explain each conflict. Counts cover the preview edition (`npm run preview`) at `1fdeb90`: 13,070 captures,
of which 11,414 match and 1,656 differ. One capture can have several causes, so items 1 to 8 add up to more.
Of the 1,656, 230 have two or three causes from items 1 to 3. The rest have one.

| Item | Captures | Choices | Owner's choice and date |
|---|---:|---|---|
| 1. Listen with care total, 21 or 20 min | 864 | Correct the mocks, or accept | |
| 2. Dark placeholder colour | 358 | Lighten it in the mocks, or accept | |
| 3. Form actions below 576 px | 334 | Exempt short rows from L2-017.2, or accept | |
| 4. Decoded picture while playing and paused | 124 | Accept the real frame, or [draw the art over it](023-start-real-paused-video-on-both-devices.md#what-would-match-at-every-width) | |
| 5. Picture credit on the mobile article | 68 | Add it to the mobile mock, or accept | |
| 6. Caption at 0:00 on the restored video | 68 | Move the mock to 1:30, or accept | |
| 7. Credits opened from the pause video name that video | 30 | Accept, or add a credits mock for that lesson | |
| 8. Which plan mock governs which width | 68 | Confirm the split at 576 px, or name one mock | |
| 9. Unfinished outline steps are buttons in the mocks and text in the app | 0 | Accept, or let learners open steps out of order | |
| 10. The five expert video mocks lack some of the app's styles | 150, counted apart | Repair the mocks, as below | |
| 11. Which edition the 100% goal covers | [6,151, counted apart](#the-edition-on-the-live-site) | The preview edition, the personal library at https://sento.local, or both. Then whether `/lesson/pause` must open there, and whether home needs a mock with its expert section | |

Items 1 to 9 also account for every difference at 360, 430, 480, 640, 820, 1024, 1280
and 1920 px, at two device pixels per CSS pixel at 390 and 1440 px, with text at 200%
at every recorded width from 320 to 1440 px, and with text at 125, 150 and 175% at 320, 390,
768 and 1440 px, in both themes.
Item 9 only shows on hover, keyboard focus and press.
[042](042-verify-contrast-touch-targets-and-reduced-motion.md#hover-focus-and-press) records what they showed.

The candidate now differs from the mocks only where two sources disagree or a
decoded video frame stands in for vector art. None of these has an owner
decision yet. The app follows the middle column until one is recorded here.

| Mock | The app follows | To match the mock instead |
|---|---|---|
| [Library](../mocks/pages/library/default.html), [guides](../mocks/pages/guides/default.html) and Listen with care [outlines](../mocks/pages/outline/empathy.html) print 21 min above steps that add up to 20 | L2-008.1, a total equal to its steps | Correct the mocks to 20. Giving a step another minute can't match, because the library and outline mocks also print each step's minutes, and those add up to 20 |
| [Library](../mocks/pages/library/default.html) and [editor](../mocks/pages/editor/default.html) keep form actions on one line below 576 px | L2-017.2, a single column | Exempt short form actions from L2-017.2 |
| Dark [placeholder text](../mocks/pages/library/default.html) measures 2.87:1 | L2-019.1, at least 4.5:1 | Lighten the colour in the mocks |
| [Article, mobile](../mocks/pages/article/mobile.html) omits the picture credit | [Article, default](../mocks/pages/article/default.html) and L2-016.2 | Add the credit to the mobile mock |
| [Video, restored](../mocks/pages/video/restored.html) shows the 1:30 caption at 0:00 | L2-007.1, captions in time with the sound | Move the mock to 1:30 |

Item 9 looks the same until someone points at a step or tabs to it. The app follows
L2-008.4, where a finished step opens the next one in order, and it refuses the address
of a later step. Buttons that do nothing would mislead learners.

[Video, paused](../mocks/pages/video/paused.html) no longer needs a choice. It
drops the Guide's name where [playing](../mocks/pages/video/playing.html) keeps
it, and the app now does both. [025](025-offer-synchronized-captions-and-independent-descriptions.md#caption-line-and-loading-layout)
explains how that fits L2-007.1.

[Plan, mobile](../mocks/pages/plan/mobile.html) governs below 576 px and
[plan, default](../mocks/pages/plan/default.html) governs wider screens, so each
is matched at the widths it describes. [Article, mobile](../mocks/pages/article/mobile.html)
can't govern phones the same way, because it drops a credit that L2-016.2
requires.

[Credits](../mocks/pages/credits/default.html) opened from Feelings in focus now
match the mock. They used to add Local example data · Not approved for release.
[L2-024.5](../specs/L2.md#l2-024-journey-regression-tests) says a local
deployment's media credits omit that notice and no requirement asks for it, so
the line is gone. This applies the written requirement. It isn't an owner's
choice, and amending L2-024.5 would bring the line back.

Credits opened from A moment to pause still differ, because the mock only shows
the Feelings in focus credit. The app names the lesson the learner came from.

The [expert video](../mocks/pages/watch/default.html) and [expert library](../mocks/pages/watch/library.html)
mocks were added with the sourced edition. They differ from the app in all 150 captures: five states at 320, 390, 576,
768 and 1440 px and at 100, 150 and 200% text, in both themes. They load the shared styles but not
`reader.css` or `cards.css`, and they draw links as buttons. So the words "Watch" and the extra topics,
meant for screen readers only, show on the page, and most library cards lose their colour. Matching
that would harm the app. With those styles, links and the chosen expert put back in the mocks, all 900 captures
at 18 widths from 320 to 1440 px and at 100, 125, 150, 175 and 200% text are exact. That leaves out the
pictures and the player, which come from YouTube. Hovering, focusing and pressing each control in the
default, offline and library states at 390 and 1440 px also matches, in all 624 states. The mocks need that repair.

Three choices have no requirement to settle them.

| Choice | The candidate now | The other option |
|---|---|---|
| Picture in [playing](../mocks/pages/video/playing.html) and [paused](../mocks/pages/video/paused.html) | A decoded frame of the mocks' artwork. It matches the mocks exactly at 390 and 1440 px, and at 1440 px on a screen with two device pixels per CSS pixel. Other widths scale it or place it differently, so its edges differ. [023](023-start-real-paused-video-on-both-devices.md#clips-that-keep-every-colour) explains what is left | Draw the art over the frame. It matches at nearly every size tried, but learners would no longer see the video itself. More clips can't match every width. [023](023-start-real-paused-video-on-both-devices.md#what-would-match-at-every-width) has the measurements |
| Narration in the two [example lessons](../videos/README.md) | Three-minute clips that follow the mocks' transcripts, with quiet stretches of about 73 and 85 seconds. Nobody has listened to them yet | Restore the twenty-second pair from `88802c6`, which doesn't match the mocks' times |
| Magic Patterns as a second reference | The frame's project history tracks only `package.json`, so no revision fixes what was reviewed. The HTML mocks govern | Export the frame at a fixed revision, or state which one is approved |

### The edition on the live site

https://sento.local serves the personal library that `npm run deploy:local` starts. The counts for items 1 to 9
come from the preview edition, which holds the lessons the mocks show. The two differ in ways only the owner can settle.

- **The first page of the parity task doesn't open there.** https://sento.local/lesson/pause?release=v1 says
  "Lesson unavailable. This lesson has moved." So does `/lesson/focus`. [054](054-replace-every-lesson-with-sourced-material.md)
  replaced both lessons with sourced ones. `/credits` and `/reference` are 404, because only the preview has them.
- **Home is longer than its mocks.** It adds "Watch an expert" with six videos under the three starting cards.
  At 1440 px it is 1,710 px tall against 936, and at 390 px 3,395 against 1,273. No mock shows that section.
  The part above it matches apart from the minutes, which come from the real lessons.
- **Other pages show sourced lessons, plans and exercises**, so their words, lengths and counts can't match the mocks.

The live edition was compared with every mock that shares a route, at the same widths, text sizes and themes, at
`aee0ac1`. Of 7,772 captures, 1,621 match and 6,151 differ:

| Cause | Captures |
|---|---:|
| Sourced lessons, plans and exercises | 5,763 |
| Home's added section and the real minutes above it | 220 |
| `/lesson/pause` and `/lesson/focus` unavailable | 168 |

The same code was then given the lessons the mocks show, to rule out anything else. Of 8,148 captures, 6,514 match.
The rest are items 1 to 3 (1,262, all exact once those choices are undone), home's added section (220, exact above it),
the article's figure credit, which only the preview has (84), and item 8 (68).

If the goal covers the live site, the mocks need the sourced content, or the live site needs the two lessons back.
