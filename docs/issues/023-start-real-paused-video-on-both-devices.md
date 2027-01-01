# 023 — Start real paused video on both devices

**Status:** Blocked · **Type:** Slice · **Journey:** J08 · **Effort:** 2 days

## Goal

Play, pause, seek, replay or continue to a related activity. Serve two original rights-cleared clips with range support.

## Dependencies

[009 — Browse a topic and return to the same card](009-browse-a-topic-and-return-to-the-same-card.md) · [007 — Show credits where permission requires them](007-show-credits-where-permission-requires-them.md)

## Requirements

[L2-006 Real playback](../specs/L2.md#l2-006-real-playback)

## Design

[Watch a lesson](../detailed-designs/learning/watch-a-lesson/README.md)

- HTML states — [video / default](../mocks/pages/video/default.html) · [video / playing](../mocks/pages/video/playing.html) · [video / mobile](../mocks/pages/video/mobile.html)
- Magic Patterns — [video / default](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=bzHpxCdDRPnNvvr9ZhzkCn) · [video / playing](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=m8m5tKtZqjvqw7dHfDXQ4X) · [video / mobile](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=x4TRNkZAvQ8bfYghFmLzD4). Check [frame mappings](../mocks/manifest.json) for derived variants.
- [Semantic tokens](../design-system/tokens/tokens.css) — `--color-focus-ring`, `--text-body`, `--layout-margin`
- Components — [player](../design-system/components/player.html) · [slider](../design-system/components/slider.html)
- Patterns — [content](../design-system/patterns/content.html)

Use Playwright with the Page Object Model against the running candidate at 390 × 844 touch and 1440 × 900 desktop. Reuse AppShell, RecoveryPanel, LessonPage, PlayerPanel for locators and actions. Keep visible outcome assertions in specs. Run success, error and recovery in both themes.

## Acceptance tests (ATDD)

**Expected initial failure and recovery.** Initially Play advances no decoded frames. Reject an invalid source, restore valid bytes and measure actual frame and clock events on each device.

### L2-006.1

Given each published video on both journey devices, when opened, then playback is paused and the title, duration and play control are present.

PlayerPanel on every published source. Check paused indicator, title, minutes and enabled Play.

`npx playwright test tests/acceptance/watch-a-lesson.spec.mjs -g 'L2-006.1'`

### L2-006.2

Given a successful media response, when play is activated, then a decoded frame appears and playback time advances by at least two seconds within five seconds on the L2-022 connection.

PlayerPanel on shaped link. Poll decoded frame callback and clock delta against click timestamp. Check visible moving picture and elapsed label.

`npx playwright test tests/acceptance/watch-a-lesson.spec.mjs -g 'L2-006.2'`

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

**Candidate scope.** Both [original lessons](../videos/README.md) have a twenty-second 1080p H.264 stream with 480 frames, AAC narration, a poster and a separate English WebVTT file. The source decks, scripts, timing and rebuild instructions document their origin. The local eSpeak NG voice kept synthesis offline. FFprobe verified both streams. Neither clip carries release approval.

**L2-006.1.** The first command above failed all eight cases at the missing Paused state on `076ffcb`. The reader showed Lesson unavailable. All eight passed after adding the two catalogue entries, release-checked manifests and inline player. The discovery regression also failed on the missing Feelings in focus card. It now checks the format, estimate, destination and return focus for both videos alongside all five pairs.

**L2-006.2.** The second command initially found no Play control in 16 browser cases. Both direct requests returned 404. With the paused view alone, Play produced no decoded picture or clock sample within five seconds. The player and range handler brought all 18 cases to green. Each cold start and retry checks the requested MP4, HTTP 206, a changed picture sampled inside a video frame callback, the media clock and the visible timer. The 16 measured starts and retries reached two seconds in 2,248 to 2,346 ms with at least 49 presented frames. The test corrupts the first stream, checks the alert and focused retry, then restores real bytes. It also checks caption cues and pause. Two supplemental HTTP cases compare full, bounded, suffix and open ranges and check 416 because the browser chooses its own ranges.

**Environment.** The [spec](../../tests/acceptance/watch-a-lesson.spec.mjs) uses LessonPage, AppShell, RecoveryPanel and PlayerPanel on loopback Chromium at 390 × 844 touch and 1440 × 900 desktop in both themes. Playback uses 4× CPU slowdown, 10 Mbps down, 2 Mbps up and 100 ms latency. No browser exemption applies. The static JavaScript app has no Angular workspace, build, type-check or lint command.

**Preparation and regressions.** Implementing-issues and implementing-incrementally guided the work. Engineering-requirements checked L1-003 against L2-006. Writing-html-mocks and extracting-design-systems covered the Sento canvas IDs, player semantics and responsive states. The ready, playing, mobile, error, loading, restored and paused mocks and the live player fit five widths in both themes. Writing-software-design-documents clarified delivery and decoding. Creating-videos guided the media build with switchable captions. Checks cover 148 mocks, 63 design pages and 192 contrast pairs. After integrating 019, 020, 021 and the 024 practice return, `npm test` passed all 3 viewer tests and `npx playwright test --output=../sento-023-results` passed all 422 cases. Keep transient Chromium profiles outside the checkout for the privacy audit.

**Integration with 024 and 025.** The [combined checks](025-offer-synchronized-captions-and-independent-descriptions.md#verification) reuse both original MP4s. FFprobe confirmed 480 frames and 20 seconds per clip. Both slide checks passed after generating the local timing files with the [offline audio step](../videos/README.md#rebuild-from-the-root).

**Blocked on prerequisites.** Issue 007 has isolated credit evidence and 009 has candidate discovery evidence. Both still depend on admission through 004. Obtain the approved files and manifest, rights proofs, signed ledger, detached signature and independently trusted reviewer key. Include the new media and authorship records, run the [release check](../detailed-designs/publication/release-material/README.md) and repeat 007, 009 and both commands above against admitted content. Attach editorial, design and assistive technology reviews before sign-off. J08 earns no completed days yet. Issue 024 owns seek and the ended practice handoff. Issue 025 owns the independent transcript and synchronization review.

## Notes

Parent — [022 — Learn by video and finish a guided plan](022-learn-by-video-and-finish-a-guided-plan.md). J08 in [journeys](../journeys.md) — Watch a video lesson. Block completion on missing prerequisite evidence or an unresolved acceptance failure.


## Playback control alignment

The [pause mock](../mocks/pages/video/pause.html?chrome=0) and the [Magic Patterns video-ready frame](https://www.magicpatterns.com/os/dC7ErYgr5cuaNXbDczt2vP?file=bzHpxCdDRPnNvvr9ZhzkCn) show icon controls for playback, captions and mute. The candidate uses that layout with its actual media, preview disclosure and live playback status. On narrow screens the status wraps below the controls. The mock has a static illustration and illustrative duration.

The added L2-006.1 acceptance case checks the right-aligned controls and toggles mute by keyboard in both themes on desktop and phone.

The inherited sticky-header regression performs its skip-link actions through the shared page object so its existing assertions pass the release evidence source audit.

## Player geometry follow-up

The player now uses the video mock's responsive stage dimensions. The poster
and decoded video fit inside the stage without cropping, and playback updates
remain visible in a live status over the stage. The seek track occupies the
mock's slot while retaining its 44 px hit area. The caption state is inside the
caption button, so hovering and focusing highlight the whole control.

The L2-006.1 control regression checks the stage height, seek target and
aligned controls at 390 and 1440 px in both themes. It failed at both sizes on
the preceding revision. The preview still shows the real lesson duration,
media, transcript, and release disclosure. A runtime-compatible reference
covering that content is still needed for exact full-page verification.

The A/AA audit caught the visible caption state missing from the button's
accessible name. The name now includes both state words and stays steady over
activation. The pressed state communicates the current setting.

## Lesson entry spacing

Direct video entry uses the format and actual duration in the metadata strip.
The back action fits beside the tag on the journey devices. The required
preview label occupies space above the lesson, and the transcript follows the
player without a blank live-region row. Restoration messages still appear
and are announced when the player recovers.

Direct entry leaves the keyboard at the document start so Tab reaches the
skip link. Guided reading and recovery still focus their destination heading.
The paused-lesson checks cover both videos, both themes, first Tab, and
transcript spacing on desktop and phone. The secure preview test also
checks that the pause lesson exposes its disclosure and fits its metadata row.

## Responsive preview disclosure

The preview disclosure now fits inside the responsive space before lesson
metadata when its text fits on one line. If the text wraps, the notice grows
in flow so it stays readable. The secure preview regression measures that
inset and verifies the disclosure fits between the sticky header and lesson
metadata. Both phone cases previously used a 40.8 px inset where the HTML
reference uses 24 px.

## Pause preview cover

The local pause preview uses the landscape from the ready HTML reference as
its native video poster. The media source, clock, disclosure, playback status,
and practice handoff still reflect the actual lesson. The preview cover is
served only by the example-data candidate. The default poster comes from the
lesson media. The secure-preview regression decodes the cover in both themes
and journey sizes, checks the video source, and verifies that the closed
preview does not serve the cover. Mute uses both reference wave strokes.

At 1440, 768 and 390 px in light mode, the initial native player comparisons
improved from 110,276 to 3,358, 62,305 to 3,625, and 26,367 to 2,291 differing
pixels respectively. The runtime badge, playback clock and cover rasterization
still differ, and the full page still needs an approved layout for the
disclosure and runtime lesson actions.

## Pause media credits

The standalone local pause lesson places Media credits after its transcript,
as shown in the ready reference. The credits page identifies the candidate
media and discloses its release status. The return link keeps the learner on
release v1. Issue 050 governs the lesson body.

The secure preview acceptance check follows the link by keyboard, checks the
release disclosure and return destination, and verifies that the closed
candidate exposes neither the link nor the credits page.

## Pause preview vector rendering

The local pause preview draws the existing landscape as an inline vector at
the stage size. The illustration leaves the stage when the first video frame
is available, including when the learner seeks before playing. The native
poster, actual timing, and live playback status remain available. The
L2-024.5 secure-preview regression exercises the transition on both
journey viewports and themes.

## Lesson actions

The [pause mock](../mocks/pages/video/pause.html) places the named practice and
a route to the plan outline below Media credits. Standalone lessons now use
that row, so practice no longer waits for the transcript or the end of the
video. A plan step still leads with Mark complete and reveals practice after
reading or watching. Both example videos show the approved cover until a frame
is decoded, and both link to their media credits.

The live playback status stays announced. It is visible while a clip loads.
The ended, caption, transcript and playback failures use the layouts from
their HTML states, with every retry intact.

At 1440 px in light mode the pause page went from 120,197 differing pixels to
562 and matches the reference height. The remainder is the real twenty-second
clock and the one-minute label.

The clock now uses the same proportional digits as the mock. Its row keeps the
other controls against the far edge, so they don't move as the time changes.
Given the mock's three-minute times, the pause page has 0 differing pixels at
390, 768 and 1440 px in both themes.

## Three-minute clips

Both example lessons now last three minutes and follow the transcript in their
mocks, with prompts at 0:00, 1:30 and 2:45 and quiet time between them. They
replace the twenty-second clips, which differed from every mock that shows a
length, a total, a caption or a transcript. The [video sources](../videos/README.md)
describe the words, the picture and the build. Both clips are still unsigned
candidates, so the owner can restore the earlier pair from the Git history.

The pause page has 0 differing pixels from its mock at 390 and 1440 px in both
themes, with no fixture. The ready, transcript and guided-step views match too.

Two differences remain while a clip is in use.

- A decoded H.264 frame is not the same pixels as the mock's vector art. With
  a lossless clip of that art the playing and paused views are exact.
- The [restored mock](../mocks/pages/video/restored.html) shows the 1:30 caption
  at 0:00. The app shows the line for the current position, which is the chime.

## Closer colours while playing

The first three-minute clips shifted whole areas of the art by up to five
colour levels. FFmpeg's default converter rounded loosely, and limited-range
colour can't hold several of the drawing's values. The build now converts with
zscale into full-range BT.709 and says so in the file. The sound is the same
stream, byte for byte.

The playing and paused pages went from 124,773 differing pixels to 37,537 at
1440 px and from 30,021 to 9,355 at 390 px, in both themes.

Most of the remaining pixels are the sky and the light green hill, which are
one level away in one or two channels. Eight-bit BT.709 can't store either
colour exactly. The rest are curved edges, which a video scales and the mock
draws. The L2-006.2 colour check compares a decoded frame with the poster. About 5
percent of its pixels differ by more than one level. The earlier clips gave 19
and 31 percent and fail the check.

## Exact picture on desktop

Playing and paused now match their mocks exactly at 1440 px, in both themes. The
earlier clips left 37,537 pixels different there and 9,355 at 390 px. Now 390 px
has 7,078.

Eight-bit BT.709 can't store the sky or the light green hill, but the browser
averages four stored pixels for each one it shows at that size. The build stores
values that average to the drawn colour. It doubles each pixel so 4:2:0 video keeps
its colour, and draws the art in place on the mock page so edges are smoothed the
same way. Encoding shifts a few values by one, so the build picks others until the
resting picture is right, then checks the finished file.

The match needs a 265 px picture on a screen with one device pixel per CSS pixel.
It was measured in Chromium drawing without a graphics chip. With default settings,
Chromium smooths 1,421 edge pixels differently between the cover and the frame.
At 1199 and 1200 px the mock draws the same art at another fraction of a pixel,
which changes about 640 edge pixels. Narrower pages show the clip at other sizes.
The L2-016.2 preview check compares the paused frame with the drawn cover and
allows no difference.

The clips grew from 4.1 to 6.3 MB. The sound is the same stream, byte for byte.

## Picture stays put when playback starts

On phones, tablets and narrow windows the picture moved sideways by up to 0.7 px when the
video replaced its cover. The browser draws the cover from a whole pixel, but it
widens a video's picture to cover part pixels. The player now gives the picture
the cover's place, rounded to whole device pixels, and repeats this when its size
changes. Ordinary lesson videos have no drawn cover and keep their layout.

| Width, one device pixel per CSS pixel | Moved before | Now | Pixels over 64 levels away, before | Now |
|---:|---:|---:|---:|---:|
| 320 | 0.46 | 0.06 | 379 | 176 |
| 390 | 0.55 | 0.11 | 397 | 191 |
| 576 | 0.47 | 0.04 | 435 | 237 |
| 768 | 0.54 | 0.11 | 590 | 379 |
| 992 | 0.58 | 0.06 | 647 | 131 |

At real device scales of 1.5, 2 and 3 the sideways shift is the same or smaller at
390, 430, 576, 768, 992 and 1440 px. An emulated scale rounds differently, so measure
with the browser's own `--force-device-scale-factor`. Most of the pixels that still differ are
one colour level away. 1440 px stays exact. The L2-016.2 preview check covers
390 px and fails with the earlier player.

## Small clip for narrow pages

Pages up to 500 px wide show every video picture 130 px high. A second clip stores that
size the way the full clip stores the desktop size, with the same sound. Playing and
paused now match their mocks exactly at 390 px too, in both themes.

| Width, one device pixel per CSS pixel | Different pixels before | Now |
|---:|---:|---:|
| 320 | 6,986 | 1,524 |
| 360 | 7,012 | 1,671 |
| 390 | 6,953 | 0 |
| 430 | 6,973 | 1,559 |
| 480 | 6,960 | 1,274 |

The other widths draw the art at another fraction of a pixel, so their edges still
differ. Between 501 and 1019 px the picture grows with the page, so a fixed clip can
match only the one width it was built for.

Real phones don't use the small clip. At a true device scale of 3 and 390 px it left
8,543 pixels more than eight levels away, against 4,439 for the full clip. The player
asks for it only below 1.5 device pixels per CSS pixel, which means narrow desktop
windows. It is 2.9 MB instead of 6.3. The L2-016.2 preview check covers 320, 390 and
576 px, and a dense phone.

## Clips that keep every colour

H.264 can't store the sky or the light green hill exactly, so whole areas were one level
out wherever the picture was scaled. The example-data preview now plays RGB VP9 clips,
which hold every colour in the drawing. They replace the small clip above.

| Clip height | Used for |
|---:|---|
| 130 px | Pages up to 500 px wide, below 1.5 device pixels per CSS pixel |
| 265 px | Pages from 1020 px wide, below 1.5 device pixels per CSS pixel |
| 530 px | Dense screens, and pages from 501 to 1019 px wide |

| Playing page | Different pixels before | Now |
|---|---:|---:|
| 576 px | 9,084 | 1,755 |
| 768 px | 15,901 | 2,477 |
| 992 px | 26,395 | 3,281 |
| 390 px, two device pixels per CSS pixel | 28,956 | 7,160 |
| 1440 px, two device pixels per CSS pixel | 135,374 | 0 |

390 and 1440 px stay exact. Other widths up to 500 px and from 1020 px are unchanged.
Only edges differ now, because a scaled video softens them and the mock draws them again.

Chromium, Chrome and Firefox decode all three clips to the exact drawing. Safari's engine
says it can play them, then fails, so the player moves to the H.264 clip and carries on.
The L2-016.2 preview check covers that, and a dense desktop screen. The resting picture is
lossless. The swell is compressed. The sound is the same stream, byte for byte. Each
visit downloads one clip of 1.9, 4.1 or 7.7 MB, or the H.264 one of 6.3 MB. A browser
that falls back has also started the RGB one.

## What would match at every width

36 captures of playing and paused still differ, all in the picture's edges. Three ways to
close them were measured on `db31e29`. None has shipped.

- **More clips.** The mock smooths its edges differently at almost every width, even where
  the picture keeps one size. Pages from 320 to 500 px need 151 different drawings, and
  pages from 1020 to 1300 px need 89. Between 501 and 1019 px the size changes too.
- **Placing the picture on part pixels.** At real device scales this helps some widths and
  harms others. Summed colour distance fell from 60,249 to 35,339 at 640 px, and rose from
  44,797 to 53,632 at 576 px and from 66,479 to 72,987 at 768 px, even at the best offset tried.
- **Drawing the art over the video.** In a prototype the cover stayed up over the paused
  frame at 1:30. The picture had no differing pixels at 320, 576, 767, 768, 991, 992, 1199
  and 1200 px in both themes, and one at 575 px. The app would also have to redraw the
  slow swell in time with the clip. That part wasn't built.

The last one is the only route found to a match. The sound, clock, captions and controls
would stay real, but learners would see a drawing in place of the decoded frame that
L2-006.2 asks for. A broken picture could also go unnoticed. The owner needs to choose it
in [001](001-html-mocks.md#differences-that-need-the-owner) first.

## Ending picture

The [ended mock](../mocks/pages/video/ended.html) shows the same art as the ready
view. Both example videos now bring their approved cover back when playback ends.
Replay, or a seek away from the end, uncovers the video again. Pausing partway
still shows the real frame. Lessons outside the example-data preview keep their
last frame.

The cover hides the video from view while it is up, because a decoded frame
behind it softened the curves. The secure preview check compares the ready and
ending pictures pixel for pixel, then replays and seeks.

The ended page went from 124,704 differing pixels to 0 at 1440 px and from
30,009 to 0 at 390 px, in both themes.
